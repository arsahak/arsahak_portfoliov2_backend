import { body, type ValidationChain } from "express-validator";
import mongoose from "mongoose";
import {
  PORTFOLIO_LINK_TYPES,
  PROJECT_STATUSES,
  PROJECT_VISIBILITIES,
  VIDEO_SOURCES,
} from "../models/portfolio.model";

const validJsonArray = (label: string) => (value: string) => {
  try {
    if (!Array.isArray(JSON.parse(value))) throw new Error();
    return true;
  } catch {
    throw new Error(`${label} must be a valid JSON array`);
  }
};

const validJsonObject = (label: string) => (value: string) => {
  try {
    const parsed = JSON.parse(value);
    if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") throw new Error();
    return true;
  } catch {
    throw new Error(`${label} must be a valid JSON object`);
  }
};

const commonRules: ValidationChain[] = [
  body("slug")
    .optional()
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Slug may contain lowercase letters, numbers, and hyphens only"),
  body("category")
    .optional()
    .custom((value) => {
      validJsonArray("Category")(value);
      const categories = JSON.parse(value) as unknown[];
      if (!categories.every((id) => mongoose.Types.ObjectId.isValid(String(id)))) {
        throw new Error("Category must contain valid ids");
      }
      return true;
    }),
  body("shortDescription").optional().trim().isLength({ max: 240 }).withMessage("Short description cannot exceed 240 characters"),
  body("techStack").optional().custom(validJsonObject("Tech stack")),
  body("keyFeatures").optional().custom(validJsonArray("Key features")),
  body("projectLinks")
    .optional()
    .custom((value) => {
      validJsonArray("Project links")(value);
      const links = JSON.parse(value) as { type?: string }[];
      if (links.some((link) => !PORTFOLIO_LINK_TYPES.includes(link.type as never))) {
        throw new Error("Project links contain an invalid type");
      }
      return true;
    }),
  body("projectStatus").optional().isIn(PROJECT_STATUSES).withMessage("Invalid project status"),
  body("visibility").optional().isIn(PROJECT_VISIBILITIES).withMessage("Invalid visibility"),
  body("videoSource").optional().isIn(VIDEO_SOURCES).withMessage("Invalid video source"),
  body("videoUrl").optional({ checkFalsy: true }).isURL({ protocols: ["http", "https"], require_protocol: true }).withMessage("Video URL must be valid"),
  body("startDate").optional({ checkFalsy: true }).isISO8601().withMessage("Start date must be valid"),
  body("endDate").optional({ checkFalsy: true }).isISO8601().withMessage("End date must be valid"),
  body("budgetAmount").optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage("Project budget cannot be negative").toFloat(),
  body("budgetCurrency").optional().equals("USD").withMessage("Project budget currency must be USD"),
  body("budgetIsPublic").optional().isBoolean().withMessage("budgetIsPublic must be a boolean").toBoolean(),
  body("isFeatured").optional().isBoolean().withMessage("isFeatured must be a boolean").toBoolean(),
  body("isBestProject").optional().isBoolean().withMessage("isBestProject must be a boolean").toBoolean(),
  body("removeFeatureImage").optional().isBoolean().toBoolean(),
  body("removeProjectVideo").optional().isBoolean().toBoolean(),
  body("keepGalleryImages").optional().custom(validJsonArray("Kept gallery images")),
];

export const createPortfolioRules: ValidationChain[] = [
  body("title").trim().notEmpty().withMessage("Project title is required"),
  body("slug").trim().notEmpty().withMessage("Slug is required"),
  body("category")
    .custom((value) => {
      validJsonArray("Category")(value);
      if ((JSON.parse(value) as unknown[]).length === 0) {
        throw new Error("Category is required");
      }
      return true;
    }),
  ...commonRules,
];

export const updatePortfolioRules: ValidationChain[] = [
  body("title").optional().trim().notEmpty().withMessage("Project title cannot be empty"),
  ...commonRules,
];

