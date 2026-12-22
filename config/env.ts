import dotenv from "dotenv";

dotenv.config();

const port = Number(process.env.PORT) || 5000;
const deploymentHost =
  process.env.API_PUBLIC_URL ||
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  process.env.VERCEL_URL;
const publicUrl = deploymentHost
  ? deploymentHost.startsWith("http")
    ? deploymentHost.replace(/\/$/, "")
    : `https://${deploymentHost.replace(/\/$/, "")}`
  : `http://localhost:${port}`;

const requiredVars = ["MONGO_URI", "JWT_SECRET"] as const;

for (const key of requiredVars) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  port,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI as string,
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  clientUrls: (process.env.CLIENT_URL || "http://localhost:3000")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
  isProduction:
    process.env.NODE_ENV === "production" || process.env.VERCEL === "1",
  publicUrl,
  jwtSecret: process.env.JWT_SECRET as string,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  // The key the website sends to save E-Pad documents (the same key is in the website code).
  epadApiKey: process.env.EPAD_API_KEY || "rpTKmOORXAfIOUzJX7z7WiP69CpNLo9K",
  // Contabo Object Storage (S3-compatible) for images, videos and PDFs
  storage: {
    endpoint: (process.env.STORAGE_ENDPOINT || "").replace(/\/$/, ""),
    region: process.env.STORAGE_REGION || "default",
    bucket: process.env.STORAGE_BUCKET || "",
    accessKey: process.env.STORAGE_ACCESS_KEY || "",
    secretKey: process.env.STORAGE_SECRET_KEY || "",
    publicUrl: (process.env.STORAGE_PUBLIC_URL || "").replace(/\/$/, ""),
    folder: process.env.STORAGE_FOLDER || "portfolio-website",
  },
};
