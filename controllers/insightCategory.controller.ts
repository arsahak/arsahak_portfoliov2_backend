import type { Request, Response } from "express";
import { InsightCategory } from "../models/insightCategory.model";
import { Insight } from "../models/insight.model";
import { asyncHandler } from "../middleware/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { uploadToSpaces, deleteFromSpaces } from "../utils/uploadToSpaces";

export const getInsightCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const [categories, insightCounts] = await Promise.all([
      InsightCategory.find().sort({ name: 1 }).lean(),
      Insight.aggregate<{ _id: unknown; insightCount: number }>([
        { $unwind: "$category" },
        { $group: { _id: "$category", insightCount: { $sum: 1 } } },
      ]),
    ]);
    const countByCategory = new Map(
      insightCounts.map(({ _id, insightCount }) => [String(_id), insightCount]),
    );
    const categoriesWithCounts = categories.map((category) => ({
      ...category,
      insightCount: countByCategory.get(String(category._id)) ?? 0,
      productCount: countByCategory.get(String(category._id)) ?? 0,
    }));

    return ApiResponse(
      res,
      200,
      "Insight categories fetched successfully",
      categoriesWithCounts,
    );
  },
);

export const getInsightCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await InsightCategory.findById(req.params.id);
    if (!category) throw new ApiError(404, "Insight category not found");
    return ApiResponse(
      res,
      200,
      "Insight category fetched successfully",
      category,
    );
  },
);

export const createInsightCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, description, parent, isActive } = req.body;

    if (parent) {
      const parentExists = await InsightCategory.exists({ _id: parent });
      if (!parentExists) throw new ApiError(422, "Parent category not found");
    }

    const image = req.file
      ? await uploadToSpaces(req.file, "insight-categories")
      : "";

    const category = await InsightCategory.create({
      name,
      description,
      image,
      parent: parent || null,
      isActive,
    });

    return ApiResponse(
      res,
      201,
      "Insight category created successfully",
      category,
    );
  },
);

export const updateInsightCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await InsightCategory.findById(req.params.id);
    if (!category) throw new ApiError(404, "Insight category not found");

    const { name, description, parent, isActive } = req.body;

    if (parent) {
      if (parent === req.params.id) {
        throw new ApiError(422, "A category cannot be its own parent");
      }
      const parentExists = await InsightCategory.exists({ _id: parent });
      if (!parentExists) throw new ApiError(422, "Parent category not found");
    }

    if (name !== undefined) category.name = name;
    if (description !== undefined) category.description = description;
    if (parent !== undefined) category.parent = parent || null;
    if (isActive !== undefined) category.isActive = isActive;

    if (req.file) {
      const previousImage = category.image;
      category.image = await uploadToSpaces(req.file, "insight-categories");
      if (previousImage) await deleteFromSpaces(previousImage);
    }

    await category.save();

    return ApiResponse(
      res,
      200,
      "Insight category updated successfully",
      category,
    );
  },
);

export const deleteInsightCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const [hasChildren, hasInsights] = await Promise.all([
      InsightCategory.exists({ parent: req.params.id }),
      Insight.exists({ category: req.params.id }),
    ]);
    if (hasChildren) {
      throw new ApiError(
        409,
        "Cannot delete a category that has subcategories",
      );
    }
    if (hasInsights) {
      throw new ApiError(409, "Cannot delete a category used by insights");
    }

    const category = await InsightCategory.findByIdAndDelete(req.params.id);
    if (!category) throw new ApiError(404, "Insight category not found");

    if (category.image) {
      await deleteFromSpaces(category.image);
    }

    return ApiResponse(res, 200, "Insight category deleted successfully");
  },
);
