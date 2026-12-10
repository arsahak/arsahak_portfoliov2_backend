import { randomUUID } from "crypto";
import path from "path";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { env } from "../config/env";

// Media storage on Contabo Object Storage (S3-compatible).
// Every file goes under <STORAGE_FOLDER>/<subfolder>/<uuid>.<ext>, e.g.
// portfolio-website/portfolio/gallery/3f2c....webp

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

let client: S3Client | null = null;

const getClient = (): S3Client => {
  const { endpoint, accessKey, secretKey, bucket, publicUrl } = env.storage;
  if (!endpoint || !accessKey || !secretKey || !bucket || !publicUrl) {
    throw new Error(
      "Storage is not configured: set STORAGE_ENDPOINT, STORAGE_ACCESS_KEY, STORAGE_SECRET_KEY, STORAGE_BUCKET and STORAGE_PUBLIC_URL",
    );
  }
  if (!client) {
    client = new S3Client({
      endpoint,
      region: env.storage.region,
      forcePathStyle: true, // Contabo uses path-style URLs
      credentials: { accessKeyId: accessKey, secretAccessKey: secretKey },
    });
  }
  return client;
};

const cleanSegment = (value: string) =>
  value
    .split("/")
    .map((part) => part.trim().replace(/[^a-zA-Z0-9._-]+/g, "-"))
    .filter(Boolean)
    .join("/");

const fileExtension = (file: Express.Multer.File) => {
  const fromName = path.extname(file.originalname || "").toLowerCase();
  if (/^\.[a-z0-9]{2,5}$/.test(fromName)) return fromName;
  return EXTENSION_BY_MIME[file.mimetype] || "";
};

/** Public URL for an object key. */
const publicUrlFor = (key: string) =>
  `${env.storage.publicUrl}/${key.split("/").map(encodeURIComponent).join("/")}`;

/** Object key for a URL we created, or null for any other URL (old ImageBB links, YouTube, ...). */
const keyFromUrl = (fileUrl: string): string | null => {
  const base = `${env.storage.publicUrl}/`;
  if (!env.storage.publicUrl || !fileUrl.startsWith(base)) return null;
  return decodeURIComponent(fileUrl.slice(base.length).split("?")[0]);
};

/** Upload a buffer (any type) and return its public URL. */
export const uploadBuffer = async (
  body: Buffer,
  contentType: string,
  subfolder: string,
  extension: string,
): Promise<string> => {
  const s3 = getClient();
  const prefix = [cleanSegment(env.storage.folder), cleanSegment(subfolder)]
    .filter(Boolean)
    .join("/");
  const key = `${prefix}/${randomUUID()}${extension}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: env.storage.bucket,
      Key: key,
      Body: body,
      ContentType: contentType || "application/octet-stream",
      // File names are unique, so browsers/CDN can cache forever.
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return publicUrlFor(key);
};

/** Upload a multer file (image, PDF or video) and return its public URL. */
export const uploadToSpaces = async (
  file: Express.Multer.File,
  subfolder = "",
): Promise<string> =>
  uploadBuffer(file.buffer, file.mimetype, subfolder, fileExtension(file));

/** Delete a file we uploaded. URLs from anywhere else are ignored. */
export const deleteFromSpaces = async (fileUrl?: string): Promise<void> => {
  if (!fileUrl) return;
  const key = keyFromUrl(fileUrl);
  if (!key) return;
  try {
    await getClient().send(
      new DeleteObjectCommand({ Bucket: env.storage.bucket, Key: key }),
    );
  } catch (error) {
    // A failed cleanup must not fail the request that triggered it.
    console.error(`Storage delete failed for ${key}: ${(error as Error).message}`);
  }
};
