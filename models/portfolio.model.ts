import mongoose, { Document, Model, Schema } from "mongoose";

export const PROJECT_STATUSES = [
  "ongoing",
  "completed",
  "maintenance",
  "upcoming",
] as const;
export const PROJECT_VISIBILITIES = ["draft", "published"] as const;
export const PORTFOLIO_LINK_TYPES = [
  "website",
  "dashboard",
  "backend",
  "mobile",
  "extension",
  "plugin",
] as const;
export const VIDEO_SOURCES = ["upload", "youtube"] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type ProjectVisibility = (typeof PROJECT_VISIBILITIES)[number];
export type PortfolioLinkType = (typeof PORTFOLIO_LINK_TYPES)[number];
export type VideoSource = (typeof VIDEO_SOURCES)[number];

export interface IPortfolioTechStack {
  frontend: string[];
  mobile: string[];
  backend: string[];
  database: string[];
  ai: string[];
  devops: string[];
}

export interface IPortfolioLink {
  type: PortfolioLinkType;
  url: string;
  githubRepoUrl: string;
  googlePlayUrl: string;
  appStoreUrl: string;
}

export interface IPortfolio extends Document {
  title: string;
  slug: string;
  category: mongoose.Types.ObjectId[];
  shortDescription: string;
  overview: string;
  techStack: IPortfolioTechStack;
  keyFeatures: string[];
  projectStatus: ProjectStatus;
  startDate?: Date;
  endDate?: Date;
  projectBudget: { amount: number; currency: "USD"; isPublic: boolean };
  projectLinks: IPortfolioLink[];
  projectVideo?: { source: VideoSource; url: string };
  featureImage: string;
  galleryImages: string[];
  isFeatured: boolean;
  isBestProject: boolean;
  visibility: ProjectVisibility;
  // Kept internally while the old order module still exists.
  sku: string;
  price: number;
  discountPrice?: number;
  unit: "pcs";
  weight: number;
  stock: number;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export const slugifyPortfolio = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const techStackSchema = new Schema<IPortfolioTechStack>(
  {
    frontend: { type: [String], default: [] },
    mobile: { type: [String], default: [] },
    backend: { type: [String], default: [] },
    database: { type: [String], default: [] },
    ai: { type: [String], default: [] },
    devops: { type: [String], default: [] },
  },
  { _id: false },
);

const linkSchema = new Schema<IPortfolioLink>(
  {
    type: { type: String, enum: PORTFOLIO_LINK_TYPES, required: true },
    url: { type: String, trim: true, default: "" },
    githubRepoUrl: { type: String, trim: true, default: "" },
    googlePlayUrl: { type: String, trim: true, default: "" },
    appStoreUrl: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const portfolioSchema = new Schema<IPortfolio>(
  {
    title: { type: String, required: [true, "Project title is required"], trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: [{ type: Schema.Types.ObjectId, ref: "Category" }],
      default: [],
      validate: {
        validator: (categories: mongoose.Types.ObjectId[]) => categories.length > 0,
        message: "At least one category is required",
      },
    },
    shortDescription: { type: String, trim: true, maxlength: 240, default: "" },
    overview: { type: String, default: "" },
    techStack: { type: techStackSchema, default: () => ({}) },
    keyFeatures: { type: [String], default: [] },
    projectStatus: { type: String, enum: PROJECT_STATUSES, default: "completed" },
    startDate: { type: Date },
    endDate: { type: Date },
    projectBudget: {
      amount: { type: Number, min: [0, "Project budget cannot be negative"], default: 0 },
      currency: { type: String, enum: ["USD"], default: "USD" },
      isPublic: { type: Boolean, default: false },
    },
    projectLinks: { type: [linkSchema], default: [] },
    projectVideo: {
      source: { type: String, enum: VIDEO_SOURCES },
      url: { type: String, trim: true },
    },
    featureImage: { type: String, trim: true, default: "" },
    galleryImages: {
      type: [String],
      default: [],
      validate: {
        validator: (images: string[]) => images.length <= 6,
        message: "A portfolio project can have at most 6 gallery images",
      },
    },
    isFeatured: { type: Boolean, default: false },
    isBestProject: { type: Boolean, default: false },
    visibility: { type: String, enum: PROJECT_VISIBILITIES, default: "draft" },
    // Legacy compatibility fields are hidden from the portfolio UI.
    sku: { type: String, unique: true, sparse: true, default: () => `PRT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` },
    price: { type: Number, min: 0, default: 0 },
    discountPrice: { type: Number, min: 0 },
    unit: { type: String, enum: ["pcs"], default: "pcs" },
    weight: { type: Number, min: 0, default: 1 },
    stock: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: false },
    sortOrder: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true },
);

portfolioSchema.pre("validate", async function () {
  if (this.isModified("slug") || !this.slug) {
    this.slug = slugifyPortfolio(this.slug || this.title);
  }

  if (!this.slug) this.invalidate("slug", "A valid slug is required");

  if (
    (this.projectStatus === "completed" || this.projectStatus === "maintenance") &&
    this.startDate &&
    this.endDate &&
    this.endDate < this.startDate
  ) {
    this.invalidate("endDate", "End date cannot be earlier than start date");
  }

  if (this.projectStatus === "ongoing" || this.projectStatus === "upcoming") {
    this.endDate = undefined;
  }

  this.price = this.projectBudget?.amount || 0;
  this.isActive = this.visibility === "published";
});

// Keep the original Mongoose model/collection name so existing order references
// and local data remain readable during the portfolio migration.
export const Portfolio =
  (mongoose.models.Product as Model<IPortfolio> | undefined) ||
  mongoose.model<IPortfolio>("Product", portfolioSchema);

