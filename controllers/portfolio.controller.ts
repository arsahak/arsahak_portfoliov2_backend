import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Category } from "../models/category.model";
import {
  Portfolio,
  type IPortfolioLink,
  type IPortfolioTechStack,
  slugifyPortfolio,
} from "../models/portfolio.model";
import { asyncHandler } from "../middleware/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { deleteFromSpaces, uploadToSpaces } from "../utils/uploadToSpaces";
import {
  deletePortfolioVideo,
  savePortfolioVideo,
} from "../utils/portfolioVideoStorage";

type UploadedFiles = Record<string, Express.Multer.File[]>;
const imageMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const videoMimeTypes = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const techStackKeys: (keyof IPortfolioTechStack)[] = [
  "frontend",
  "mobile",
  "backend",
  "database",
  "ai",
  "devops",
];

const booleanValue = (value: unknown, fallback = false) =>
  value === undefined ? fallback : value === true || value === "true";

const optionalDate = (value: unknown): Date | undefined => {
  if (!value) return undefined;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? undefined : date;
};

const parseJson = <T>(value: unknown, fallback: T, field: string): T => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value !== "string") return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    throw new ApiError(422, `${field} must contain valid JSON`);
  }
};

const cleanStringList = (value: unknown): string[] =>
  Array.isArray(value)
    ? [...new Set(value.map(String).map((item) => item.trim()).filter(Boolean))]
    : [];

const parseTechStack = (value: unknown): IPortfolioTechStack => {
  const parsed = parseJson<Partial<IPortfolioTechStack>>(value, {}, "Tech stack");
  return Object.fromEntries(
    techStackKeys.map((key) => [key, cleanStringList(parsed?.[key])]),
  ) as unknown as IPortfolioTechStack;
};

const parseLinks = (value: unknown): IPortfolioLink[] => {
  const parsed = parseJson<IPortfolioLink[]>(value, [], "Project links");
  if (!Array.isArray(parsed)) throw new ApiError(422, "Project links must be an array");
  return parsed.map((link) => ({
    type: link.type,
    url: String(link.url || "").trim(),
    githubRepoUrl: String(link.githubRepoUrl || "").trim(),
    googlePlayUrl: String(link.googlePlayUrl || "").trim(),
    appStoreUrl: String(link.appStoreUrl || "").trim(),
  }));
};

const parseCategories = (value: unknown): string[] => {
  const parsed = parseJson<unknown[]>(value, [], "Category");
  if (!Array.isArray(parsed)) throw new ApiError(422, "Category must be an array");
  return [...new Set(parsed.map(String))];
};

const ensureCategories = async (value: unknown): Promise<string[]> => {
  const categories = parseCategories(value);
  if (!categories.length) throw new ApiError(422, "Category is required");
  if (!categories.every((id) => mongoose.Types.ObjectId.isValid(id))) {
    throw new ApiError(422, "Category must contain valid ids");
  }
  const count = await Category.countDocuments({ _id: { $in: categories } });
  if (count !== categories.length) throw new ApiError(422, "Category not found");
  return categories;
};

const validateFiles = (files?: UploadedFiles) => {
  const imageFiles = [
    ...(files?.featureImage || []),
    ...(files?.galleryImages || []),
  ];
  if (imageFiles.some((file) => !imageMimeTypes.has(file.mimetype))) {
    throw new ApiError(422, "Feature and gallery files must be images");
  }
  if (imageFiles.some((file) => file.size > 5 * 1024 * 1024)) {
    throw new ApiError(422, "Each portfolio image must be 5MB or smaller");
  }
  const video = files?.projectVideo?.[0];
  if (video && !videoMimeTypes.has(video.mimetype)) {
    throw new ApiError(422, "Project video must be MP4, WebM, or MOV");
  }
};

const requestBaseUrl = (req: Request) => `${req.protocol}://${req.get("host")}`;

export const getPortfolios = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit || "20"), 10) || 20));
  const filter: Record<string, unknown> = {};

  if (req.query.category) {
    if (!mongoose.Types.ObjectId.isValid(String(req.query.category))) {
      throw new ApiError(422, "Invalid portfolio category");
    }
    filter.category = req.query.category;
  }
  if (req.query.visibility) filter.visibility = req.query.visibility;
  if (req.query.projectStatus) filter.projectStatus = req.query.projectStatus;
  if (req.query.isFeatured !== undefined) filter.isFeatured = req.query.isFeatured === "true";
  if (req.query.isBestProject !== undefined) filter.isBestProject = req.query.isBestProject === "true";
  // Backwards-compatible query used by a few existing dashboard components.
  if (req.query.isActive !== undefined) filter.visibility = req.query.isActive === "true" ? "published" : "draft";

  if (req.query.search) {
    const escaped = String(req.query.search).trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (escaped) {
      const pattern = { $regex: escaped, $options: "i" };
      filter.$or = [
        { title: pattern },
        { slug: pattern },
        { shortDescription: pattern },
        { "techStack.frontend": pattern },
        { "techStack.backend": pattern },
      ];
    }
  }

  const sortOptions: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    name: { title: 1 },
    updated: { updatedAt: -1 },
  };
  const sort = sortOptions[String(req.query.sort || "newest")] || sortOptions.newest;
  const skip = (page - 1) * limit;
  const [portfolios, total, summaryRows] = await Promise.all([
    Portfolio.find(filter).populate("category", "name slug image").sort(sort).skip(skip).limit(limit),
    Portfolio.countDocuments(filter),
    Portfolio.aggregate<{
      _id: null;
      total: number;
      published: number;
      drafts: number;
      featured: number;
      bestProjects: number;
    }>([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          published: { $sum: { $cond: [{ $eq: ["$visibility", "published"] }, 1, 0] } },
          drafts: { $sum: { $cond: [{ $eq: ["$visibility", "draft"] }, 1, 0] } },
          featured: { $sum: { $cond: ["$isFeatured", 1, 0] } },
          bestProjects: { $sum: { $cond: ["$isBestProject", 1, 0] } },
        },
      },
      { $project: { _id: 0, total: 1, published: 1, drafts: 1, featured: 1, bestProjects: 1 } },
    ]),
  ]);

  return ApiResponse(res, 200, "Portfolios fetched successfully", {
    portfolios,
    // Temporary response alias for old consumers.
    products: portfolios,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    summary: summaryRows[0] || {
      total: 0,
      published: 0,
      drafts: 0,
      featured: 0,
      bestProjects: 0,
    },
  });
});

export const getPortfolio = asyncHandler(async (req: Request, res: Response) => {
  const query = mongoose.Types.ObjectId.isValid(req.params.id)
    ? { _id: req.params.id }
    : { slug: req.params.id };
  const portfolio = await Portfolio.findOne(query).populate("category", "name slug image");
  if (!portfolio) throw new ApiError(404, "Portfolio project not found");
  return ApiResponse(res, 200, "Portfolio project fetched successfully", portfolio);
});

export const createPortfolio = asyncHandler(async (req: Request, res: Response) => {
  const categories = await ensureCategories(req.body.category);
  const files = req.files as UploadedFiles | undefined;
  validateFiles(files);
  const featureFile = files?.featureImage?.[0];
  const galleryFiles = files?.galleryImages || [];
  const videoFile = files?.projectVideo?.[0];
  if (galleryFiles.length > 6) throw new ApiError(422, "A portfolio project can have at most 6 gallery images");

  const uploadedImages: string[] = [];
  let uploadedVideo = "";
  try {
    const featureImage = featureFile ? await uploadToSpaces(featureFile, "portfolio") : "";
    if (featureImage) uploadedImages.push(featureImage);
    const galleryImages = await Promise.all(
      galleryFiles.map((file) => uploadToSpaces(file, "portfolio/gallery")),
    );
    uploadedImages.push(...galleryImages);

    const videoSource = req.body.videoSource === "youtube" ? "youtube" : "upload";
    if (videoSource === "upload" && videoFile) {
      uploadedVideo = await savePortfolioVideo(videoFile, requestBaseUrl(req));
    }
    const projectVideoUrl = videoSource === "youtube" ? String(req.body.videoUrl || "").trim() : uploadedVideo;
    const amount = Number(req.body.budgetAmount || 0);
    const visibility = req.body.visibility === "published" ? "published" : "draft";

    const portfolio = await Portfolio.create({
      title: req.body.title,
      slug: slugifyPortfolio(req.body.slug || req.body.title),
      category: categories,
      shortDescription: req.body.shortDescription || "",
      overview: req.body.overview || "",
      techStack: parseTechStack(req.body.techStack),
      keyFeatures: cleanStringList(parseJson<unknown[]>(req.body.keyFeatures, [], "Key features")),
      projectStatus: req.body.projectStatus || "completed",
      startDate: optionalDate(req.body.startDate),
      endDate: optionalDate(req.body.endDate),
      projectBudget: { amount, currency: "USD", isPublic: booleanValue(req.body.budgetIsPublic) },
      projectLinks: parseLinks(req.body.projectLinks),
      projectVideo: projectVideoUrl ? { source: videoSource, url: projectVideoUrl } : undefined,
      featureImage,
      galleryImages,
      isFeatured: booleanValue(req.body.isFeatured),
      isBestProject: booleanValue(req.body.isBestProject),
      visibility,
      price: amount,
      isActive: visibility === "published",
    });

    await portfolio.populate("category", "name slug image");
    return ApiResponse(res, 201, "Portfolio project created successfully", portfolio);
  } catch (error) {
    await Promise.all(uploadedImages.map((url) => deleteFromSpaces(url)));
    await deletePortfolioVideo(uploadedVideo);
    throw error;
  }
});

export const updatePortfolio = asyncHandler(async (req: Request, res: Response) => {
  const portfolio = await Portfolio.findById(req.params.id);
  if (!portfolio) throw new ApiError(404, "Portfolio project not found");
  if (req.body.category !== undefined) {
    portfolio.category = (await ensureCategories(
      req.body.category,
    )) as unknown as mongoose.Types.ObjectId[];
  }

  const files = req.files as UploadedFiles | undefined;
  validateFiles(files);
  const featureFile = files?.featureImage?.[0];
  const galleryFiles = files?.galleryImages || [];
  const videoFile = files?.projectVideo?.[0];
  const newUploads: string[] = [];
  const deleteAfterSave: string[] = [];
  let newVideo = "";
  let oldVideoToDelete = "";

  const simpleFields = ["title", "shortDescription", "overview"] as const;
  simpleFields.forEach((field) => {
    if (req.body[field] !== undefined) portfolio.set(field, req.body[field]);
  });
  if (req.body.slug !== undefined) portfolio.slug = slugifyPortfolio(req.body.slug);
  if (req.body.techStack !== undefined) portfolio.techStack = parseTechStack(req.body.techStack);
  if (req.body.keyFeatures !== undefined) {
    portfolio.keyFeatures = cleanStringList(parseJson<unknown[]>(req.body.keyFeatures, [], "Key features"));
  }
  if (req.body.projectLinks !== undefined) portfolio.projectLinks = parseLinks(req.body.projectLinks);
  if (req.body.projectStatus !== undefined) portfolio.projectStatus = req.body.projectStatus;
  if (req.body.startDate !== undefined) portfolio.startDate = optionalDate(req.body.startDate);
  if (req.body.endDate !== undefined) portfolio.endDate = optionalDate(req.body.endDate);
  if (req.body.budgetAmount !== undefined || req.body.budgetIsPublic !== undefined) {
    portfolio.projectBudget = {
      amount: req.body.budgetAmount !== undefined ? Number(req.body.budgetAmount || 0) : portfolio.projectBudget?.amount || 0,
      currency: "USD",
      isPublic: req.body.budgetIsPublic !== undefined
        ? booleanValue(req.body.budgetIsPublic)
        : Boolean(portfolio.projectBudget?.isPublic),
    };
  }
  if (req.body.isFeatured !== undefined) portfolio.isFeatured = booleanValue(req.body.isFeatured);
  if (req.body.isBestProject !== undefined) portfolio.isBestProject = booleanValue(req.body.isBestProject);
  if (req.body.visibility !== undefined) {
    portfolio.visibility = req.body.visibility === "published" ? "published" : "draft";
  }

  try {
    if (featureFile) {
      const uploaded = await uploadToSpaces(featureFile, "portfolio");
      newUploads.push(uploaded);
      if (portfolio.featureImage) deleteAfterSave.push(portfolio.featureImage);
      portfolio.featureImage = uploaded;
    } else if (booleanValue(req.body.removeFeatureImage)) {
      if (portfolio.featureImage) deleteAfterSave.push(portfolio.featureImage);
      portfolio.featureImage = "";
    }

    if (req.body.keepGalleryImages !== undefined || galleryFiles.length) {
      const requested = parseJson<unknown[]>(req.body.keepGalleryImages, portfolio.galleryImages, "Kept gallery images");
      const kept = Array.isArray(requested)
        ? requested.map(String).filter((url) => portfolio.galleryImages.includes(url))
        : [];
      if (kept.length + galleryFiles.length > 6) {
        throw new ApiError(422, "A portfolio project can have at most 6 gallery images");
      }
      const uploaded = await Promise.all(
        galleryFiles.map((file) => uploadToSpaces(file, "portfolio/gallery")),
      );
      newUploads.push(...uploaded);
      deleteAfterSave.push(...portfolio.galleryImages.filter((url) => !kept.includes(url)));
      portfolio.galleryImages = [...kept, ...uploaded];
    }

    const videoSource = req.body.videoSource === "youtube" ? "youtube" : "upload";
    const oldVideo = portfolio.projectVideo?.url || "";
    if (booleanValue(req.body.removeProjectVideo)) {
      portfolio.projectVideo = undefined;
      oldVideoToDelete = oldVideo;
    }
    if (videoSource === "youtube") {
      const videoUrl = String(req.body.videoUrl || "").trim();
      portfolio.projectVideo = videoUrl ? { source: "youtube", url: videoUrl } : undefined;
      if (oldVideo && portfolio.projectVideo?.url !== oldVideo) oldVideoToDelete = oldVideo;
    } else if (videoFile) {
      newVideo = await savePortfolioVideo(videoFile, requestBaseUrl(req));
      portfolio.projectVideo = { source: "upload", url: newVideo };
      if (oldVideo) oldVideoToDelete = oldVideo;
    } else if (portfolio.projectVideo?.source === "youtube") {
      portfolio.projectVideo = undefined;
    }

    await portfolio.save();
    await Promise.all(deleteAfterSave.map((url) => deleteFromSpaces(url)));
    await deletePortfolioVideo(oldVideoToDelete);
    await portfolio.populate("category", "name slug image");
    return ApiResponse(res, 200, "Portfolio project updated successfully", portfolio);
  } catch (error) {
    await Promise.all(newUploads.map((url) => deleteFromSpaces(url)));
    await deletePortfolioVideo(newVideo);
    throw error;
  }
});

export const deletePortfolio = asyncHandler(async (req: Request, res: Response) => {
  const portfolio = await Portfolio.findById(req.params.id);
  if (!portfolio) throw new ApiError(404, "Portfolio project not found");
  await portfolio.deleteOne();
  await Promise.all([
    deleteFromSpaces(portfolio.featureImage),
    ...portfolio.galleryImages.map((url) => deleteFromSpaces(url)),
    deletePortfolioVideo(portfolio.projectVideo?.url),
  ]);
  return ApiResponse(res, 200, "Portfolio project deleted successfully");
});
