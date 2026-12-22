import { Router } from "express";
import {
  deleteEpadDocument,
  getEpadDocument,
  getEpadRefStatus,
  getPublicEpadDocument,
  issueEpadDocument,
  listEpadDocuments,
  updateEpadStatus,
} from "../controllers/epad.controller";
import { authorize, protect } from "../middleware/auth";
import { requireEpadKey } from "../middleware/epadKey";
import { validate } from "../middleware/validate";
import {
  epadRefQueryRules,
  issueEpadRules,
  listEpadRules,
  updateEpadStatusRules,
} from "../validators/epad.validator";

const router = Router();
const staff = [protect, authorize("manager", "admin", "superadmin")];

/**
 * @swagger
 * tags:
 *   name: E-Pad
 *   description: Letters and invoices issued from the website's E-Pad, and their QR verification
 */

/**
 * @swagger
 * /epad/ref-status:
 *   get:
 *     summary: Check whether a reference number is free, and get the next free one (website E-Pad)
 *     tags: [E-Pad]
 *     parameters:
 *       - in: header
 *         name: x-epad-key
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: ref
 *         required: true
 *         schema: { type: string, example: QS/HR/2026/001 }
 *     responses:
 *       200: { description: "taken, the document using it (if any), and next" }
 *       401: { description: Invalid E-Pad key }
 */
router.get("/ref-status", requireEpadKey, epadRefQueryRules, validate, getEpadRefStatus);

/**
 * @swagger
 * /epad/issue:
 *   post:
 *     summary: Save a document when the website's E-Pad downloads it
 *     description: >
 *       Creates the document, or counts another download when nothing changed.
 *       A reference already used for different content gives 409 unless replace is true.
 *     tags: [E-Pad]
 *     parameters:
 *       - in: header
 *         name: x-epad-key
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refNo, kind, title, content]
 *             properties:
 *               refNo: { type: string }
 *               kind: { type: string, enum: [appointment, offer, experience, letter, invoice] }
 *               title: { type: string }
 *               recipient: { type: string }
 *               detailLabel: { type: string }
 *               detailValue: { type: string }
 *               issueDate: { type: string }
 *               signatory: { type: object }
 *               content: { type: object }
 *               replace: { type: boolean }
 *     responses:
 *       200: { description: Downloaded again or replaced }
 *       201: { description: Saved }
 *       409: { description: The reference is used for another document }
 *       410: { description: The reference was revoked }
 */
router.post("/issue", requireEpadKey, issueEpadRules, validate, issueEpadDocument);

/**
 * @swagger
 * /epad/public:
 *   get:
 *     summary: Look up a document by reference number (the verify page its QR code opens)
 *     tags: [E-Pad]
 *     parameters:
 *       - in: query
 *         name: ref
 *         required: true
 *         schema: { type: string, example: QS/HR/2026/001 }
 *     responses:
 *       200:
 *         description: The document as issued
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/EpadDocument' }
 *       404: { description: No document has this reference number }
 */
router.get("/public", epadRefQueryRules, validate, getPublicEpadDocument);

/**
 * @swagger
 * /epad:
 *   get:
 *     summary: List issued documents, newest first, with totals (staff)
 *     tags: [E-Pad]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: kind
 *         schema: { type: string, enum: [all, appointment, offer, experience, letter, invoice] }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [all, valid, revoked] }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: "documents, summary and pagination" }
 */
router.get("/", ...staff, listEpadRules, validate, listEpadDocuments);

/**
 * @swagger
 * /epad/{id}:
 *   get:
 *     summary: Get one document with its content and history (staff)
 *     tags: [E-Pad]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: The document
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/EpadDocument' }
 *       404: { description: Not found }
 *   delete:
 *     summary: Delete a document for good (admin)
 *     tags: [E-Pad]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Deleted }
 */
router
  .route("/:id")
  .get(...staff, getEpadDocument)
  .delete(protect, authorize("admin", "superadmin"), deleteEpadDocument);

/**
 * @swagger
 * /epad/{id}/status:
 *   patch:
 *     summary: Revoke a document or make it valid again (staff)
 *     tags: [E-Pad]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [valid, revoked] }
 *               reason: { type: string }
 *     responses:
 *       200: { description: Updated }
 */
router.patch("/:id/status", ...staff, updateEpadStatusRules, validate, updateEpadStatus);

export default router;
