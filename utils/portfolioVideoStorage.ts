import { deleteFromSpaces, uploadToSpaces } from "./uploadToSpaces";

// Portfolio videos live in object storage next to the images:
// <STORAGE_FOLDER>/portfolio/videos/<uuid>.mp4

export const savePortfolioVideo = (file: Express.Multer.File): Promise<string> =>
  uploadToSpaces(file, "portfolio/videos");

export const deletePortfolioVideo = (url?: string): Promise<void> =>
  deleteFromSpaces(url);
