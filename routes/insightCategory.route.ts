import { Router } from "express";
import {
  getInsightCategories,
  getInsightCategory,
  createInsightCategory,
  updateInsightCategory,
  deleteInsightCategory,
} from "../controllers/insightCategory.controller";
import { protect, authorize } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { upload } from "../middleware/upload";
import {
  createInsightCategoryRules,
  updateInsightCategoryRules,
} from "../validators/insightCategory.validator";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: InsightCategories
 *   description: Insight category management
 */

/**
 * @swagger
 * /insight-categories:
 *   get:
 *     summary: List all insight categories
 *     tags: [InsightCategories]
 *     responses:
 *       200:
 *         description: Insight categories fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/InsightCategory'
 *   post:
 *     summary: Create an insight category (manager/admin/superadmin only)
 *     tags: [InsightCategories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/InsightCategoryInput'
 *     responses:
 *       201:
 *         description: Insight category created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/InsightCategory'
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       403:
 *         description: Not permitted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       422:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 */
router
  .route("/")
  .get(getInsightCategories)
  .post(
    protect,
    authorize("manager", "admin", "superadmin"),
    upload.single("image"),
    createInsightCategoryRules,
    validate,
    createInsightCategory,
  );

/**
 * @swagger
 * /insight-categories/{id}:
 *   get:
 *     summary: Get an insight category by id
 *     tags: [InsightCategories]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Insight category fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/InsightCategory'
 *       404:
 *         description: Insight category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *   patch:
 *     summary: Update an insight category (manager/admin/superadmin only)
 *     tags: [InsightCategories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/InsightCategoryInput'
 *     responses:
 *       200:
 *         description: Insight category updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/InsightCategory'
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       403:
 *         description: Not permitted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       404:
 *         description: Insight category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       422:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *   delete:
 *     summary: Delete an insight category (manager/admin/superadmin only)
 *     description: Fails with 409 if the category has subcategories.
 *     tags: [InsightCategories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Insight category deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       403:
 *         description: Not permitted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       404:
 *         description: Insight category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       409:
 *         description: Insight category has subcategories
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 */
router
  .route("/:id")
  .get(getInsightCategory)
  .patch(
    protect,
    authorize("manager", "admin", "superadmin"),
    upload.single("image"),
    updateInsightCategoryRules,
    validate,
    updateInsightCategory,
  )
  .delete(
    protect,
    authorize("manager", "admin", "superadmin"),
    deleteInsightCategory,
  );

export default router;
