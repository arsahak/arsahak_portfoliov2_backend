import multer from "multer";
import { ApiError } from "../utils/ApiError";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const REVIEW_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_PORTFOLIO_FILE_SIZE = 100 * 1024 * 1024;
const PORTFOLIO_MIME_TYPES = [
  ...ALLOWED_MIME_TYPES,
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(
        new ApiError(422, "Only JPEG, PNG, WEBP, or GIF images are allowed")
      );
    }
    cb(null, true);
  },
});

export const reviewUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 5 },
  fileFilter: (req, file, cb) => {
    if (!REVIEW_MIME_TYPES.includes(file.mimetype)) {
      return cb(
        new ApiError(422, "Only JPEG, PNG, WEBP, or PDF attachments are allowed")
      );
    }
    cb(null, true);
  },
});

export const portfolioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PORTFOLIO_FILE_SIZE, files: 8 },
  fileFilter: (_req, file, cb) => {
    if (!PORTFOLIO_MIME_TYPES.includes(file.mimetype)) {
      return cb(
        new ApiError(
          422,
          "Portfolio media must be JPEG, PNG, WEBP, GIF, MP4, WebM, or MOV",
        ),
      );
    }
    cb(null, true);
  },
});
