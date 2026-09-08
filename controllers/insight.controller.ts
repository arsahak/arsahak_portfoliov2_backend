import type { Request, Response } from "express";
import mongoose from "mongoose";
import { InsightCategory } from "../models/insightCategory.model";
import { Insight, slugifyInsight } from "../models/insight.model";
import { asyncHandler } from "../middleware/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { uploadToSpaces, deleteFromSpaces } from "../utils/uploadToSpaces";

const imageMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const booleanValue = (value: unknown, fallback = false) =>
  value === undefined ? fallback : value === true || value === "true";

const parseJson = <T>(value: unknown, fallback: T, field: string): T => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value !== "string") return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    throw new ApiError(422, `${field} must contain valid JSON`);
  }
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
  const count = await InsightCategory.countDocuments({ _id: { $in: categories } });
  if (count !== categories.length) throw new ApiError(422, "Category not found");
  return categories;
};

const validateFeatureImage = (file?: Express.Multer.File) => {
  if (!file) return;
  if (!imageMimeTypes.has(file.mimetype)) {
    throw new ApiError(422, "Feature image must be a JPEG, PNG, WEBP, or GIF");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new ApiError(422, "Feature image must be 5MB or smaller");
  }
};

export const getInsights = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit || "20"), 10) || 20));
  const filter: Record<string, unknown> = {};

  if (req.query.category) {
    if (!mongoose.Types.ObjectId.isValid(String(req.query.category))) {
      throw new ApiError(422, "Invalid insight category");
    }
    filter.category = req.query.category;
  }
  if (req.query.visibility) filter.visibility = req.query.visibility;
  if (req.query.isFeatured !== undefined) filter.isFeatured = req.query.isFeatured === "true";

  if (req.query.search) {
    const escaped = String(req.query.search).trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (escaped) {
      const pattern = { $regex: escaped, $options: "i" };
      filter.$or = [{ title: pattern }, { slug: pattern }, { shortDescription: pattern }];
    }
  }

  const skip = (page - 1) * limit;
  const [insights, total] = await Promise.all([
    Insight.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Insight.countDocuments(filter),
  ]);

  return ApiResponse(res, 200, "Insights fetched successfully", {
    insights,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const getInsight = asyncHandler(async (req: Request, res: Response) => {
  const query = mongoose.Types.ObjectId.isValid(req.params.id)
    ? { _id: req.params.id }
    : { slug: req.params.id };
  const insight = await Insight.findOne(query).populate("category", "name slug");
  if (!insight) throw new ApiError(404, "Insight not found");
  return ApiResponse(res, 200, "Insight fetched successfully", insight);
});

export const createInsight = asyncHandler(async (req: Request, res: Response) => {
  const categories = await ensureCategories(req.body.category);
  const file = req.file;
  validateFeatureImage(file);

  let featureImage = "";
  try {
    if (file) featureImage = await uploadToSpaces(file, "insights");

    const visibility = req.body.visibility === "published" ? "published" : "draft";
    const insight = await Insight.create({
      title: req.body.title,
      slug: slugifyInsight(req.body.slug || req.body.title),
      category: categories,
      shortDescription: req.body.shortDescription || "",
      description: req.body.description || "",
      featureImage,
      isFeatured: booleanValue(req.body.isFeatured),
      visibility,
    });

    await insight.populate("category", "name slug");
    return ApiResponse(res, 201, "Insight created successfully", insight);
  } catch (error) {
    if (featureImage) await deleteFromSpaces(featureImage);
    throw error;
  }
});

export const updateInsight = asyncHandler(async (req: Request, res: Response) => {
  const insight = await Insight.findById(req.params.id);
  if (!insight) throw new ApiError(404, "Insight not found");

  if (req.body.category !== undefined) {
    insight.category = (await ensureCategories(
      req.body.category,
    )) as unknown as mongoose.Types.ObjectId[];
  }

  const file = req.file;
  validateFeatureImage(file);

  if (req.body.title !== undefined) insight.title = req.body.title;
  if (req.body.slug !== undefined) insight.slug = slugifyInsight(req.body.slug);
  if (req.body.shortDescription !== undefined) insight.shortDescription = req.body.shortDescription;
  if (req.body.description !== undefined) insight.description = req.body.description;
  if (req.body.isFeatured !== undefined) insight.isFeatured = booleanValue(req.body.isFeatured);
  if (req.body.visibility !== undefined) {
    insight.visibility = req.body.visibility === "published" ? "published" : "draft";
  }

  const oldImage = insight.featureImage;
  let newImage = "";
  try {
    if (file) {
      newImage = await uploadToSpaces(file, "insights");
      insight.featureImage = newImage;
    } else if (booleanValue(req.body.removeFeatureImage)) {
      insight.featureImage = "";
    }

    await insight.save();
    if ((file || booleanValue(req.body.removeFeatureImage)) && oldImage) {
      await deleteFromSpaces(oldImage);
    }
    await insight.populate("category", "name slug");
    return ApiResponse(res, 200, "Insight updated successfully", insight);
  } catch (error) {
    if (newImage) await deleteFromSpaces(newImage);
    throw error;
  }
});

export const deleteInsight = asyncHandler(async (req: Request, res: Response) => {
  const insight = await Insight.findById(req.params.id);
  if (!insight) throw new ApiError(404, "Insight not found");
  await insight.deleteOne();
  if (insight.featureImage) await deleteFromSpaces(insight.featureImage);
  return ApiResponse(res, 200, "Insight deleted successfully");
});
