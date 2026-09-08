import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

const videoDirectory = path.resolve(process.cwd(), "uploads/portfolio/videos");
const extensionByMime: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

export const savePortfolioVideo = async (
  file: Express.Multer.File,
  publicBaseUrl: string,
): Promise<string> => {
  await mkdir(videoDirectory, { recursive: true });
  const extension = extensionByMime[file.mimetype] || ".mp4";
  const fileName = `${randomUUID()}${extension}`;
  await writeFile(path.join(videoDirectory, fileName), file.buffer);
  return `${publicBaseUrl.replace(/\/$/, "")}/uploads/portfolio/videos/${fileName}`;
};

export const deletePortfolioVideo = async (url?: string): Promise<void> => {
  if (!url || !url.includes("/uploads/portfolio/videos/")) return;
  const fileName = path.basename(new URL(url, "http://localhost").pathname);
  if (!/^[a-f0-9-]+\.(mp4|webm|mov)$/i.test(fileName)) return;
  try {
    await unlink(path.join(videoDirectory, fileName));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
};
