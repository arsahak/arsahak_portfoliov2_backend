import { Router } from "express";
import authRoutes from "./auth.route";
import userRoutes from "./user.route";
import categoryRoutes from "./category.route";
import insightCategoryRoutes from "./insightCategory.route";
import productRoutes from "./product.route";
import portfolioRoutes from "./portfolio.route";
import insightRoutes from "./insight.route";
import orderRoutes from "./order.route";
import reviewRoutes from "./review.route";
import clientRoutes from "./client.route";
import messagesRoutes from "./messages.route";
import dashboardRoutes from "./dashboard.route";
import epadRoutes from "./epad.route";

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Check API health
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 */
router.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is healthy" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/categories", categoryRoutes);
router.use("/insight-categories", insightCategoryRoutes);
router.use("/products", productRoutes);
router.use("/portfolios", portfolioRoutes);
router.use("/insights", insightRoutes);
router.use("/orders", orderRoutes);
router.use("/reviews", reviewRoutes);
router.use("/clients", clientRoutes);
router.use("/customers", clientRoutes);
router.use("/messages", messagesRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/epad", epadRoutes);

export default router;
