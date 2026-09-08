import { Router } from "express";
import {
  createInsight,
  deleteInsight,
  getInsight,
  getInsights,
  updateInsight,
} from "../controllers/insight.controller";
import { authorize, protect } from "../middleware/auth";
import { upload } from "../middleware/upload";
import { validate } from "../middleware/validate";
import {
  createInsightRules,
  updateInsightRules,
} from "../validators/insight.validator";

const router = Router();
const manage = [protect, authorize("manager", "admin", "superadmin")];

router
  .route("/")
  .get(getInsights)
  .post(...manage, upload.single("featureImage"), createInsightRules, validate, createInsight);

router
  .route("/:id")
  .get(getInsight)
  .patch(...manage, upload.single("featureImage"), updateInsightRules, validate, updateInsight)
  .delete(...manage, deleteInsight);

export default router;
