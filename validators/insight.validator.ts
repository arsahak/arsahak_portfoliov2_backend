import { body, type ValidationChain } from "express-validator";
import mongoose from "mongoose";
import { INSIGHT_VISIBILITIES } from "../models/insight.model";

const validJsonArray = (label: string) => (value: string) => {
  try {
    if (!Array.isArray(JSON.parse(value))) throw new Error();
    return true;
  } catch {
    throw new Error(`${label} must be a valid JSON array`);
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
  body("shortDescription")
    .optional()
    .trim()
    .isLength({ max: 240 })
    .withMessage("Short description cannot exceed 240 characters"),
  body("visibility").optional().isIn(INSIGHT_VISIBILITIES).withMessage("Invalid visibility"),
  body("isFeatured").optional().isBoolean().withMessage("isFeatured must be a boolean").toBoolean(),
  body("removeFeatureImage").optional().isBoolean().toBoolean(),
];

export const createInsightRules: ValidationChain[] = [
  body("title").trim().notEmpty().withMessage("Title is required"),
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

export const updateInsightRules: ValidationChain[] = [
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty"),
  ...commonRules,
];
