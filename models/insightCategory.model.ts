import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInsightCategory extends Document {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parent?: mongoose.Types.ObjectId | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");

/**
 * @swagger
 * components:
 *   schemas:
 *     InsightCategory:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 656f1c2e8f1b2c0012a34567
 *         name:
 *           type: string
 *           example: Web Development
 *         slug:
 *           type: string
 *           example: web-development
 *         description:
 *           type: string
 *           example: Full-stack web projects and platforms
 *         image:
 *           type: string
 *           example: https://example.com/insight-categories/web-development.jpg
 *         parent:
 *           type: string
 *           nullable: true
 *           description: Parent category id, for subcategories
 *           example: null
 *         isActive:
 *           type: boolean
 *           example: true
 *         productCount:
 *           type: integer
 *           readOnly: true
 *           description: Number of insight entries assigned to this category
 *           example: 12
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     InsightCategoryInput:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         parent:
 *           type: string
 *           nullable: true
 *         isActive:
 *           type: boolean
 *         image:
 *           type: string
 *           format: binary
 */
const insightCategorySchema = new Schema<IInsightCategory>(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      unique: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    parent: {
      type: Schema.Types.ObjectId,
      ref: "InsightCategory",
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

insightCategorySchema.pre("validate", async function (next) {
  if (this.parent && String(this.parent) === String(this._id)) {
    this.invalidate("parent", "A category cannot be its own parent");
  }

  if (this.isModified("name") || !this.slug) {
    const base = slugify(this.name);
    let candidate = base;
    let counter = 1;
    const InsightCategoryModel = this.constructor as Model<IInsightCategory>;

    while (
      await InsightCategoryModel.exists({
        slug: candidate,
        _id: { $ne: this._id },
      })
    ) {
      candidate = `${base}-${counter++}`;
    }

    this.slug = candidate;
  }

  next();
});

export const InsightCategory = mongoose.model<IInsightCategory>(
  "InsightCategory",
  insightCategorySchema,
);
