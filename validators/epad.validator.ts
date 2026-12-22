import { body, query, type ValidationChain } from "express-validator";
import { EPAD_KINDS, EPAD_REF_MAX, EPAD_REF_PATTERN, EPAD_STATUSES } from "../models/epad.model";

/** An uploaded signature: a PNG, JPEG, WEBP or GIF data: URL of at most 1.5MB. */
const SIGNATURE_IMAGE = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/;
const MAX_SIGNATURE_IMAGE = 1_500_000;
/** The document's own text and numbers, without the signature image. */
const MAX_CONTENT = 200_000;

const refRule = (chain: ValidationChain) =>
  chain
    .trim()
    .notEmpty()
    .withMessage("Reference number is required")
    .isLength({ max: EPAD_REF_MAX })
    .withMessage(`Reference number cannot exceed ${EPAD_REF_MAX} characters`)
    .matches(EPAD_REF_PATTERN)
    .withMessage("Reference number may contain letters, digits and - _ . / only");

const text = (field: string, max: number) =>
  body(field).optional({ values: "null" }).isString().withMessage(`${field} must be text`).trim().isLength({ max });

export const issueEpadRules: ValidationChain[] = [
  refRule(body("refNo")),
  body("kind").isIn(EPAD_KINDS).withMessage("Unknown document type"),
  body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 120 }),
  text("recipient", 200),
  text("detailLabel", 40),
  text("detailValue", 300),
  body("issueDate")
    .optional({ values: "falsy" })
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Issue date must be yyyy-mm-dd"),
  body("signatory").optional().isObject().withMessage("Signatory must be an object"),
  text("signatory.name", 120),
  text("signatory.title", 160),
  body("signatory.mode").optional().isIn(["digital", "image", "none"]).withMessage("Unknown signature mode"),
  body("signatory.seal").optional().isIn(["signatory", "company", "none"]).withMessage("Unknown seal"),
  body("signatory.signatureImage")
    .optional({ values: "falsy" })
    .isString()
    .isLength({ max: MAX_SIGNATURE_IMAGE })
    .withMessage("Signature image is too large")
    .matches(SIGNATURE_IMAGE)
    .withMessage("Signature image must be a PNG, JPEG, WEBP or GIF"),
  body("content")
    .isObject()
    .withMessage("Content must be an object")
    .custom((value) => {
      if (JSON.stringify(value).length > MAX_CONTENT) throw new Error("Content is too large");
      return true;
    }),
  body("replace").optional().isBoolean().withMessage("replace must be a boolean").toBoolean(),
];

export const epadRefQueryRules: ValidationChain[] = [refRule(query("ref"))];

export const listEpadRules: ValidationChain[] = [
  query("kind").optional({ values: "falsy" }).isIn(["all", ...EPAD_KINDS]).withMessage("Unknown document type"),
  query("status").optional({ values: "falsy" }).isIn(["all", ...EPAD_STATUSES]).withMessage("Unknown status"),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const updateEpadStatusRules: ValidationChain[] = [
  body("status").isIn(EPAD_STATUSES).withMessage("Status must be valid or revoked"),
  body("reason").optional().isString().trim().isLength({ max: 300 }).withMessage("Reason cannot exceed 300 characters"),
];
