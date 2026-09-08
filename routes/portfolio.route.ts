import { Router } from "express";
import {
  createPortfolio,
  deletePortfolio,
  getPortfolio,
  getPortfolios,
  updatePortfolio,
} from "../controllers/portfolio.controller";
import { authorize, protect } from "../middleware/auth";
import { portfolioUpload } from "../middleware/upload";
import { validate } from "../middleware/validate";
import {
  createPortfolioRules,
  updatePortfolioRules,
} from "../validators/portfolio.validator";

const router = Router();
const portfolioMedia = portfolioUpload.fields([
  { name: "featureImage", maxCount: 1 },
  { name: "galleryImages", maxCount: 6 },
  { name: "projectVideo", maxCount: 1 },
]);
const manage = [protect, authorize("manager", "admin", "superadmin")];

router
  .route("/")
  .get(getPortfolios)
  .post(...manage, portfolioMedia, createPortfolioRules, validate, createPortfolio);

router
  .route("/:id")
  .get(getPortfolio)
  .patch(...manage, portfolioMedia, updatePortfolioRules, validate, updatePortfolio)
  .delete(...manage, deletePortfolio);

export default router;

