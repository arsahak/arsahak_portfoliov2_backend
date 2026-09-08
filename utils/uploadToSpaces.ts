import { env } from "../config/env";

export const uploadToSpaces = async (
  file: Express.Multer.File,
  _subfolder = "",
): Promise<string> => {
  const body = new URLSearchParams({
    key: env.imagebbApiKey,
    image: file.buffer.toString("base64"),
    name: file.originalname,
  });
  const response = await fetch("https://api.imgbb.com/1/upload", {
    method: "POST",
    body,
  });

  const result = (await response.json()) as {
    success?: boolean;
    data?: { display_url?: string; url?: string };
    error?: { message?: string };
  };

  if (!response.ok || !result.success || !result.data?.display_url) {
    throw new Error(result.error?.message || "ImageBB upload failed");
  }

  return result.data.display_url;
};

export const deleteFromSpaces = async (fileUrl?: string): Promise<void> => {
  void fileUrl;
};
