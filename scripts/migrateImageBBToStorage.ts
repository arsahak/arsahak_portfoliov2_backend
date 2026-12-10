/**
 * Copy every ImageBB image still referenced in MongoDB into Contabo Object
 * Storage and point the database at the new URLs.
 *
 * Scans every collection and every string field (including HTML content from
 * the blog editor), so nothing has to be listed by hand.
 *
 *   npm run migrate:imagebb            # dry run: only shows what it would change
 *   npm run migrate:imagebb -- --apply # really upload and update the database
 */
import path from "path";
import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { uploadBuffer } from "../utils/uploadToSpaces";

const APPLY = process.argv.includes("--apply");
const IMAGEBB_URL = /https?:\/\/(?:i\.)?ibb\.co\/[^\s"'<>)\\]+/g;

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

const moved = new Map<string, string>(); // old URL -> new URL
const failed = new Set<string>();

const isPlainContainer = (value: unknown): value is Record<string, unknown> | unknown[] =>
  Array.isArray(value) ||
  (value !== null &&
    typeof value === "object" &&
    !(value as { _bsontype?: string })._bsontype &&
    !(value instanceof Date) &&
    !Buffer.isBuffer(value));

const collectUrls = (value: unknown, found: Set<string>) => {
  if (typeof value === "string") {
    for (const match of value.match(IMAGEBB_URL) || []) found.add(match);
  } else if (isPlainContainer(value)) {
    for (const item of Object.values(value)) collectUrls(item, found);
  }
};

const replaceUrls = (value: unknown): unknown => {
  if (typeof value === "string") {
    return value.replace(IMAGEBB_URL, (url) => moved.get(url) || url);
  }
  if (Array.isArray(value)) return value.map(replaceUrls);
  if (isPlainContainer(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, replaceUrls(item)]),
    );
  }
  return value;
};

const moveImage = async (url: string, collection: string) => {
  if (moved.has(url) || failed.has(url)) return;
  if (!APPLY) {
    moved.set(url, "(new storage URL)");
    return;
  }
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const contentType = (response.headers.get("content-type") || "").split(";")[0];
    const fromName = path.extname(new URL(url).pathname).toLowerCase();
    const extension = /^\.[a-z0-9]{2,5}$/.test(fromName)
      ? fromName
      : EXTENSION_BY_MIME[contentType] || "";
    const body = Buffer.from(await response.arrayBuffer());
    const newUrl = await uploadBuffer(body, contentType, `migrated/${collection}`, extension);
    moved.set(url, newUrl);
    console.log(`  moved  ${url}\n      -> ${newUrl}`);
  } catch (error) {
    failed.add(url);
    console.error(`  FAILED ${url}: ${(error as Error).message}`);
  }
};

const run = async () => {
  await connectDB();
  const db = mongoose.connection.db;
  if (!db) throw new Error("No database connection");

  console.log(APPLY ? "Mode: APPLY (uploading + updating DB)" : "Mode: DRY RUN (add --apply to change anything)");
  let updatedDocs = 0;

  for (const { name } of await db.listCollections({}, { nameOnly: true }).toArray()) {
    if (name.startsWith("system.")) continue;
    const collection = db.collection(name);

    for await (const doc of collection.find({})) {
      const changes: Record<string, unknown> = {};

      for (const [field, value] of Object.entries(doc)) {
        if (field === "_id") continue;
        const urls = new Set<string>();
        collectUrls(value, urls);
        if (!urls.size) continue;

        for (const url of urls) await moveImage(url, name);
        const next = replaceUrls(value);
        if (JSON.stringify(next) !== JSON.stringify(value)) changes[field] = next;
      }

      const fields = Object.keys(changes);
      if (!fields.length) continue;
      console.log(`${name} ${doc._id}: ${fields.join(", ")}`);
      if (APPLY) await collection.updateOne({ _id: doc._id }, { $set: changes });
      updatedDocs += 1;
    }
  }

  console.log(
    `\n${APPLY ? "Updated" : "Would update"} ${updatedDocs} document(s), ` +
      `${moved.size} image(s)${failed.size ? `, ${failed.size} failed (kept old URL)` : ""}.`,
  );
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
