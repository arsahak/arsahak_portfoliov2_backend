import { Router } from "express";
import {
  getConversationForStaff,
  getMyConversation,
  getRealtimeTicket,
  listConversations,
  replyToConversation,
  sendClientMessage,
  submitContactMessage,
  updateConversationStatus,
} from "../controllers/messages.controller";
import { authorize, protect } from "../middleware/auth";
import { optionalAuth } from "../middleware/optionalAuth";
import { validate } from "../middleware/validate";
import { submitContactMessageRules } from "../validators/messages.validator";

const router = Router();
const staff = [protect, authorize("manager", "admin", "superadmin")] as const;

router.get("/conversation", optionalAuth, getMyConversation);
router.post("/conversation/messages", optionalAuth, sendClientMessage);
router.post("/realtime-ticket", optionalAuth, getRealtimeTicket);

/**
 * @swagger
 * /messages/contact:
 *   post:
 *     summary: Submit a portfolio contact-form inquiry
 *     tags: [Messages]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email]
 *             properties:
 *               name: { type: string, minLength: 2, maxLength: 100 }
 *               email: { type: string, format: email, maxLength: 200 }
 *               phone: { type: string, maxLength: 40 }
 *               projectName: { type: string, maxLength: 120 }
 *               projectType: { type: string, maxLength: 120 }
 *               message: { type: string, maxLength: 2000 }
 *     responses:
 *       201: { description: Project inquiry received }
 *       422: { description: Invalid contact details }
 */
router.post("/contact", submitContactMessageRules, validate, submitContactMessage);

router.get("/admin/conversations", ...staff, listConversations);
router.get("/admin/conversations/:id", ...staff, getConversationForStaff);
router.post("/admin/conversations/:id/replies", ...staff, replyToConversation);
router.patch("/admin/conversations/:id/status", ...staff, updateConversationStatus);

export default router;
