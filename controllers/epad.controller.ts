import type { Request, Response } from "express";
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import {
  EPAD_KINDS,
  EpadDocument,
  epadRefKey,
  type EpadEvent,
  type IEpadDocument,
} from "../models/epad.model";
import { asyncHandler } from "../middleware/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";

const HISTORY_LIMIT = 200;
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** What the document says, signatory included: two saves with the same hash are the same document. */
function documentHash(doc: {
  kind: string;
  title: string;
  recipient: string;
  detailLabel: string;
  detailValue: string;
  issueDate: string;
  signatory: unknown;
  content: unknown;
}) {
  const { kind, title, recipient, detailLabel, detailValue, issueDate, signatory, content } = doc;
  return createHash("sha256")
    .update(JSON.stringify({ kind, title, recipient, detailLabel, detailValue, issueDate, signatory, content }))
    .digest("hex");
}

function event(action: EpadEvent, by: string, note = "") {
  return { $each: [{ action, at: new Date(), note, by }], $slice: -HISTORY_LIMIT };
}

function staffName(req: Request) {
  const user = req.user as { firstName?: string; lastName?: string; email?: string } | undefined;
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  return name || user?.email || "Staff";
}

/**
 * The next free number in a reference's series: QS/HR/2026/001 → QS/HR/2026/004
 * when 001 to 003 are taken. A reference without a trailing number gets /001.
 */
async function nextFreeRef(refNo: string) {
  const match = /^(.*?)(\d+)$/.exec(refNo);
  const prefix = match ? match[1] : `${refNo}/`;
  const width = match ? match[2].length : 3;
  const taken = await EpadDocument.find(
    { refKey: { $regex: `^${escapeRegex(epadRefKey(prefix))}\\d+$` } },
    { refKey: 1 },
  ).lean();
  const highest = taken.reduce((max, doc) => {
    const n = Number.parseInt(doc.refKey.slice(prefix.length), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  return `${prefix}${String(highest + 1).padStart(width, "0")}`;
}

const summaryOf = (doc: IEpadDocument) => ({
  _id: doc._id,
  refNo: doc.refNo,
  kind: doc.kind,
  title: doc.title,
  recipient: doc.recipient,
  issueDate: doc.issueDate,
  status: doc.status,
  createdAt: doc.createdAt,
});

/** 409: the reference is used by another document. Says which, and the next free number. */
async function conflict(res: Response, existing: IEpadDocument | null) {
  if (!existing) throw new ApiError(409, "This reference number is already used");
  return res.status(409).json({
    success: false,
    message: `${existing.refNo} is already used for another document`,
    data: { document: summaryOf(existing), next: await nextFreeRef(existing.refNo) },
  });
}

/** For the website's E-Pad: is this reference free, and which number comes next? */
export const getEpadRefStatus = asyncHandler(async (req: Request, res: Response) => {
  const refNo = str(req.query.ref);
  const existing = await EpadDocument.findOne({ refKey: epadRefKey(refNo) });
  return ApiResponse(res, 200, "Reference checked", {
    refNo,
    taken: Boolean(existing),
    document: existing ? summaryOf(existing) : null,
    next: existing ? await nextFreeRef(refNo) : refNo,
  });
});

/**
 * Saves a document when the website's E-Pad downloads it. A new reference is
 * created. The same reference with the same content only counts the download.
 * The same reference with different content is refused (409) unless `replace`
 * is set, so one number never quietly ends up on two documents. An invoice
 * number can never be replaced.
 */
export const issueEpadDocument = asyncHandler(async (req: Request, res: Response) => {
  const signatory = req.body.signatory ?? {};
  const mode = ["digital", "image", "none"].includes(signatory.mode) ? signatory.mode : "digital";
  const fields = {
    refNo: str(req.body.refNo),
    kind: req.body.kind as (typeof EPAD_KINDS)[number],
    title: str(req.body.title),
    recipient: str(req.body.recipient),
    detailLabel: str(req.body.detailLabel),
    detailValue: str(req.body.detailValue),
    issueDate: str(req.body.issueDate),
    signatory: {
      name: str(signatory.name),
      title: str(signatory.title),
      mode,
      seal: ["signatory", "company", "none"].includes(signatory.seal) ? signatory.seal : "signatory",
      signatureImage: mode === "image" ? str(signatory.signatureImage) : "",
    },
    content: req.body.content as Record<string, unknown>,
  };
  const contentHash = documentHash(fields);
  const refKey = epadRefKey(fields.refNo);
  const now = new Date();

  const existing = await EpadDocument.findOne({ refKey });
  if (!existing) {
    try {
      const created = await EpadDocument.create({
        ...fields,
        refKey,
        contentHash,
        downloads: 1,
        lastDownloadedAt: now,
        history: [{ action: "created", at: now, by: "E-Pad" }],
      });
      return ApiResponse(res, 201, "Document saved", { document: summaryOf(created), outcome: "created" });
    } catch (error) {
      // Saved by another request a moment ago: treat it as taken.
      if ((error as { code?: number }).code !== 11000) throw error;
      const raced = await EpadDocument.findOne({ refKey });
      return conflict(res, raced);
    }
  }

  if (existing.status === "revoked") {
    throw new ApiError(410, `${existing.refNo} was revoked. Use a new reference number.`);
  }

  if (existing.contentHash === contentHash) {
    const updated = await EpadDocument.findByIdAndUpdate(
      existing._id,
      { $inc: { downloads: 1 }, $set: { lastDownloadedAt: now }, $push: { history: event("downloaded", "E-Pad") } },
      { new: true },
    );
    return ApiResponse(res, 200, "Document downloaded again", {
      document: summaryOf(updated ?? existing),
      outcome: "unchanged",
    });
  }

  // An invoice number belongs to one invoice for good: it can never be replaced.
  const isInvoice = existing.kind === "invoice" || fields.kind === "invoice";
  if (isInvoice || req.body.replace !== true) return conflict(res, existing);

  const updated = await EpadDocument.findByIdAndUpdate(
    existing._id,
    {
      $set: { ...fields, refKey, contentHash, lastDownloadedAt: now },
      $inc: { downloads: 1 },
      $push: { history: event("replaced", "E-Pad", "Content changed and downloaded again") },
    },
    { new: true, runValidators: true },
  );
  return ApiResponse(res, 200, "Document replaced", { document: summaryOf(updated ?? existing), outcome: "replaced" });
});

/** For the website's verify page, which the QR code opens. Anyone can look a reference up. */
export const getPublicEpadDocument = asyncHandler(async (req: Request, res: Response) => {
  const doc = await EpadDocument.findOne(
    { refKey: epadRefKey(str(req.query.ref)) },
    {
      refNo: 1,
      kind: 1,
      title: 1,
      recipient: 1,
      detailLabel: 1,
      detailValue: 1,
      issueDate: 1,
      signatory: 1,
      content: 1,
      status: 1,
      revokedReason: 1,
      revokedAt: 1,
      createdAt: 1,
      updatedAt: 1,
    },
  ).lean();
  if (!doc) throw new ApiError(404, "No document has this reference number");
  return ApiResponse(res, 200, "Document found", doc);
});

/** Every document issued, newest first, for the dashboard. */
export const listEpadDocuments = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const filter: Record<string, unknown> = {};
  const kind = str(req.query.kind);
  const status = str(req.query.status);
  if (kind && kind !== "all") filter.kind = kind;
  if (status && status !== "all") filter.status = status;
  const search = escapeRegex(str(req.query.search).slice(0, 100));
  if (search) {
    const pattern = { $regex: search, $options: "i" };
    filter.$or = [{ refNo: pattern }, { recipient: pattern }, { title: pattern }, { detailValue: pattern }];
  }

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [documents, total, totals, byKind] = await Promise.all([
    EpadDocument.find(filter, { content: 0, history: 0, "signatory.signatureImage": 0, contentHash: 0 })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    EpadDocument.countDocuments(filter),
    EpadDocument.aggregate<{ total: number; valid: number; revoked: number; thisMonth: number; downloads: number }>([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          valid: { $sum: { $cond: [{ $eq: ["$status", "valid"] }, 1, 0] } },
          revoked: { $sum: { $cond: [{ $eq: ["$status", "revoked"] }, 1, 0] } },
          thisMonth: { $sum: { $cond: [{ $gte: ["$createdAt", monthStart] }, 1, 0] } },
          downloads: { $sum: "$downloads" },
        },
      },
    ]),
    EpadDocument.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$kind", count: { $sum: 1 } } }]),
  ]);

  const counts = Object.fromEntries(EPAD_KINDS.map((k) => [k, 0])) as Record<string, number>;
  for (const row of byKind) counts[row._id] = row.count;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return ApiResponse(res, 200, "E-Pad documents fetched", {
    documents,
    summary: {
      total: totals[0]?.total ?? 0,
      valid: totals[0]?.valid ?? 0,
      revoked: totals[0]?.revoked ?? 0,
      thisMonth: totals[0]?.thisMonth ?? 0,
      downloads: totals[0]?.downloads ?? 0,
      byKind: counts,
    },
    pagination: { total, page, limit, totalPages, hasPreviousPage: page > 1, hasNextPage: page < totalPages },
  });
});

const findById = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(404, "Document not found");
  const doc = await EpadDocument.findById(id, { contentHash: 0 });
  if (!doc) throw new ApiError(404, "Document not found");
  return doc;
};

/** One document, with its content and history. */
export const getEpadDocument = asyncHandler(async (req: Request, res: Response) => {
  return ApiResponse(res, 200, "E-Pad document fetched", await findById(req.params.id));
});

/** Revokes a document (its QR code then shows it as revoked) or makes it valid again. */
export const updateEpadStatus = asyncHandler(async (req: Request, res: Response) => {
  const doc = await findById(req.params.id);
  const status = req.body.status as "valid" | "revoked";
  if (doc.status === status) {
    return ApiResponse(res, 200, `Document is already ${status}`, doc);
  }
  const reason = str(req.body.reason);
  const updated = await EpadDocument.findByIdAndUpdate(
    doc._id,
    status === "revoked"
      ? {
          $set: { status, revokedReason: reason, revokedAt: new Date() },
          $push: { history: event("revoked", staffName(req), reason) },
        }
      : {
          $set: { status, revokedReason: "" },
          $unset: { revokedAt: 1 },
          $push: { history: event("restored", staffName(req), reason) },
        },
    { new: true, projection: { contentHash: 0 } },
  );
  return ApiResponse(res, 200, status === "revoked" ? "Document revoked" : "Document restored", updated);
});

/** Deletes a document for good: its QR code then shows "not verified". */
export const deleteEpadDocument = asyncHandler(async (req: Request, res: Response) => {
  const doc = await findById(req.params.id);
  await doc.deleteOne();
  return ApiResponse(res, 200, "Document deleted");
});
