import mongoose, { Document, Model, Schema } from "mongoose";

export const INSIGHT_VISIBILITIES = ["draft", "published"] as const;
export type InsightVisibility = (typeof INSIGHT_VISIBILITIES)[number];

export interface IInsight extends Document {
  title: string;
  slug: string;
  category: mongoose.Types.ObjectId[];
  shortDescription: string;
  description: string;
  featureImage: string;
  isFeatured: boolean;
  visibility: InsightVisibility;
  createdAt: Date;
  updatedAt: Date;
}

export const slugifyInsight = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * @swagger
 * components:
 *   schemas:
 *     Insight:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         title:
 *           type: string
 *           example: The State of AI Tooling in 2026
 *         slug:
 *           type: string
 *           example: state-of-ai-tooling-2026
 *         category:
 *           type: array
 *           items:
 *             type: string
 *         shortDescription:
 *           type: string
 *         description:
 *           type: string
 *         featureImage:
 *           type: string
 *         isFeatured:
 *           type: boolean
 *         visibility:
 *           type: string
 *           enum: [draft, published]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
const insightSchema = new Schema<IInsight>(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: [{ type: Schema.Types.ObjectId, ref: "InsightCategory" }],
      default: [],
      validate: {
        validator: (categories: mongoose.Types.ObjectId[]) => categories.length > 0,
        message: "At least one category is required",
      },
    },
    shortDescription: { type: String, trim: true, maxlength: 240, default: "" },
    description: { type: String, default: "" },
    featureImage: { type: String, trim: true, default: "" },
    isFeatured: { type: Boolean, default: false },
    visibility: {
      type: String,
      enum: INSIGHT_VISIBILITIES,
      default: "draft",
    },
  },
  { timestamps: true },
);

insightSchema.pre("validate", function (next) {
  if (this.isModified("slug") || !this.slug) {
    this.slug = slugifyInsight(this.slug || this.title);
  }
  if (!this.slug) this.invalidate("slug", "A valid slug is required");
  next();
});

export const Insight =
  (mongoose.models.Insight as Model<IInsight> | undefined) ||
  mongoose.model<IInsight>("Insight", insightSchema);
