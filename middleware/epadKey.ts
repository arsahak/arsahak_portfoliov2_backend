import type { Request, Response, NextFunction } from "express";
import { createHash, timingSafeEqual } from "node:crypto";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/**
 * Lets the website's E-Pad (its server, never the browser) save documents:
 * it must send EPAD_API_KEY in the x-epad-key header.
 */
export const requireEpadKey = (req: Request, _res: Response, next: NextFunction) => {
  if (!env.epadApiKey) {
    return next(new ApiError(503, "E-Pad is not set up on the API (EPAD_API_KEY)"));
  }
  const sent = req.get("x-epad-key") || "";
  if (!sent || !timingSafeEqual(sha256(sent), sha256(env.epadApiKey))) {
    return next(new ApiError(401, "Invalid E-Pad key"));
  }
  next();
};
