import mongoose, { Document, Model, Schema } from "mongoose";

export const EPAD_KINDS = ["appointment", "offer", "experience", "letter", "invoice"] as const;
export type EpadKind = (typeof EPAD_KINDS)[number];

export const EPAD_STATUSES = ["valid", "revoked"] as const;
export type EpadStatus = (typeof EPAD_STATUSES)[number];

export const EPAD_EVENTS = ["created", "downloaded", "replaced", "revoked", "restored"] as const;
export type EpadEvent = (typeof EPAD_EVENTS)[number];

/** Letters, digits and - _ . / between them, e.g. QS/HR/2026/001 or QS-INV-2026-001. */
export const EPAD_REF_PATTERN = /^[A-Za-z0-9]+(?:[-_./][A-Za-z0-9]+)*$/;
export const EPAD_REF_MAX = 60;

/** Reference numbers are unique whatever their case: QS/HR/2026/001 and qs/hr/2026/001 are the same. */
export const epadRefKey = (refNo: string) => refNo.trim().toUpperCase();

export interface IEpadSignatory {
  name: string;
  title: string;
  mode: "digital" | "image" | "none";
  seal: "signatory" | "company" | "none";
  /** An uploaded signature (data: URL), only when mode is "image". */
  signatureImage: string;
}

export interface IEpadHistory {
  action: EpadEvent;
  at: Date;
  note: string;
  by: string;
}

export interface IEpadDocument extends Document {
  refNo: string;
  refKey: string;
  kind: EpadKind;
  title: string;
  recipient: string;
  detailLabel: string;
  detailValue: string;
  /** yyyy-mm-dd, as printed on the document. */
  issueDate: string;
  signatory: IEpadSignatory;
  /** Everything needed to show the document again exactly as issued. */
  content: Record<string, unknown>;
  contentHash: string;
  status: EpadStatus;
  revokedReason: string;
  revokedAt?: Date;
  downloads: number;
  lastDownloadedAt?: Date;
  history: IEpadHistory[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     EpadDocument:
 *       type: object
 *       description: A letter or invoice issued from the website's E-Pad, kept so its QR code can be verified.
 *       properties:
 *         _id: { type: string }
 *         refNo: { type: string, example: QS/HR/2026/001 }
 *         kind: { type: string, enum: [appointment, offer, experience, letter, invoice] }
 *         title: { type: string, example: Appointment letter }
 *         recipient: { type: string, example: Karim Ahmed }
 *         detailLabel: { type: string, example: Position }
 *         detailValue: { type: string, example: Frontend Developer }
 *         issueDate: { type: string, example: "2026-12-22" }
 *         signatory:
 *           type: object
 *           properties:
 *             name: { type: string }
 *             title: { type: string }
 *             mode: { type: string, enum: [digital, image, none] }
 *             seal: { type: string, enum: [signatory, company, none] }
 *         content: { type: object }
 *         status: { type: string, enum: [valid, revoked] }
 *         revokedReason: { type: string }
 *         downloads: { type: integer }
 *         lastDownloadedAt: { type: string, format: date-time }
 *         history:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               action: { type: string, enum: [created, downloaded, replaced, revoked, restored] }
 *               at: { type: string, format: date-time }
 *               note: { type: string }
 *               by: { type: string }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 */
const signatorySchema = new Schema<IEpadSignatory>(
  {
    name: { type: String, trim: true, default: "" },
    title: { type: String, trim: true, default: "" },
    mode: { type: String, enum: ["digital", "image", "none"], default: "digital" },
    seal: { type: String, enum: ["signatory", "company", "none"], default: "signatory" },
    signatureImage: { type: String, default: "" },
  },
  { _id: false },
);

const historySchema = new Schema<IEpadHistory>(
  {
    action: { type: String, enum: EPAD_EVENTS, required: true },
    at: { type: Date, default: Date.now },
    note: { type: String, default: "" },
    by: { type: String, default: "" },
  },
  { _id: false },
);

const epadSchema = new Schema<IEpadDocument>(
  {
    refNo: {
      type: String,
      required: [true, "Reference number is required"],
      trim: true,
      maxlength: EPAD_REF_MAX,
      match: [EPAD_REF_PATTERN, "Reference number may contain letters, digits and - _ . / only"],
    },
    refKey: { type: String, required: true, unique: true },
    kind: { type: String, enum: EPAD_KINDS, required: true, index: true },
    title: { type: String, trim: true, required: true },
    recipient: { type: String, trim: true, default: "" },
    detailLabel: { type: String, trim: true, default: "" },
    detailValue: { type: String, trim: true, default: "" },
    issueDate: { type: String, trim: true, default: "" },
    signatory: { type: signatorySchema, default: () => ({}) },
    content: { type: Schema.Types.Mixed, required: true },
    contentHash: { type: String, required: true },
    status: { type: String, enum: EPAD_STATUSES, default: "valid", index: true },
    revokedReason: { type: String, trim: true, default: "" },
    revokedAt: { type: Date },
    downloads: { type: Number, default: 0 },
    lastDownloadedAt: { type: Date },
    history: { type: [historySchema], default: [] },
  },
  { timestamps: true, minimize: false },
);

epadSchema.index({ createdAt: -1 });

epadSchema.pre("validate", function (next) {
  if (this.refNo) this.refKey = epadRefKey(this.refNo);
  next();
});

export const EpadDocument =
  (mongoose.models.EpadDocument as Model<IEpadDocument> | undefined) ||
  mongoose.model<IEpadDocument>("EpadDocument", epadSchema);
