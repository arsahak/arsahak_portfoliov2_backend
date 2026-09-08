import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { Category } from "../models/category.model";
import { Insight } from "../models/insight.model";
import { InsightCategory } from "../models/insightCategory.model";
import { Message } from "../models/messages.model";
import { Portfolio } from "../models/portfolio.model";
import { User } from "../models/user.model";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";

const DASHBOARD_PERIODS = [
  "today",
  "last-7-days",
  "last-30-days",
  "this-month",
  "last-3-months",
  "last-6-months",
  "this-year",
  "last-year",
] as const;
type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number];
type BucketUnit = "hour" | "day" | "month";

const TIMEZONE = "Asia/Dhaka";
const OFFSET_MS = 6 * 60 * 60 * 1000;
const localDate = (year: number, month: number, day: number, hour = 0) =>
  new Date(Date.UTC(year, month, day, hour) - OFFSET_MS);
const localParts = (date: Date) => {
  const shifted = new Date(date.getTime() + OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
  };
};

const periodRange = (period: DashboardPeriod, now = new Date()) => {
  const { year, month, day } = localParts(now);
  const today = localDate(year, month, day);
  let start: Date;
  let end = now;
  let unit: BucketUnit;
  switch (period) {
    case "today":
      start = today;
      unit = "hour";
      break;
    case "last-7-days":
      start = new Date(today.getTime() - 6 * 86400000);
      unit = "day";
      break;
    case "last-30-days":
      start = new Date(today.getTime() - 29 * 86400000);
      unit = "day";
      break;
    case "this-month":
      start = localDate(year, month, 1);
      unit = "day";
      break;
    case "last-3-months":
      start = localDate(year, month - 2, 1);
      unit = "month";
      break;
    case "last-6-months":
      start = localDate(year, month - 5, 1);
      unit = "month";
      break;
    case "last-year":
      start = localDate(year - 1, 0, 1);
      end = localDate(year, 0, 1);
      unit = "month";
      break;
    default:
      start = localDate(year, 0, 1);
      unit = "month";
  }
  return { start, end, unit };
};

const bucketKey = (date: Date, unit: BucketUnit) => {
  const { year, month, day, hour } = localParts(date);
  const two = (value: number) => String(value).padStart(2, "0");
  if (unit === "hour") return `${year}-${two(month + 1)}-${two(day)} ${two(hour)}:00`;
  if (unit === "day") return `${year}-${two(month + 1)}-${two(day)}`;
  return `${year}-${two(month + 1)}`;
};

const bucketLabel = (date: Date, unit: BucketUnit, period: DashboardPeriod) => {
  if (unit === "hour") {
    return new Intl.DateTimeFormat("en-US", { hour: "numeric", timeZone: TIMEZONE }).format(date);
  }
  if (unit === "day") {
    return new Intl.DateTimeFormat("en-US", {
      ...(period === "last-7-days"
        ? { weekday: "short" as const }
        : { month: "short" as const, day: "numeric" as const }),
      timeZone: TIMEZONE,
    }).format(date);
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: period === "last-year" ? undefined : "2-digit",
    timeZone: TIMEZONE,
  }).format(date);
};

const buildBuckets = (period: DashboardPeriod, start: Date, end: Date, unit: BucketUnit) => {
  const result: Array<{ key: string; label: string }> = [];
  let cursor = start;
  while (cursor < end) {
    result.push({ key: bucketKey(cursor, unit), label: bucketLabel(cursor, unit, period) });
    if (unit === "hour") cursor = new Date(cursor.getTime() + 3600000);
    else if (unit === "day") cursor = new Date(cursor.getTime() + 86400000);
    else {
      const { year, month } = localParts(cursor);
      cursor = localDate(year, month + 1, 1);
    }
  }
  return result;
};

const dateFormat = (unit: BucketUnit) =>
  unit === "hour" ? "%Y-%m-%d %H:00" : unit === "day" ? "%Y-%m-%d" : "%Y-%m";
const percentageChange = (current: number, previous: number) =>
  previous === 0 ? (current === 0 ? 0 : 100) : Number((((current - previous) / previous) * 100).toFixed(1));

export const getDashboardOverview = asyncHandler(async (req: Request, res: Response) => {
  const period = String(req.query.period || "this-year") as DashboardPeriod;
  if (!DASHBOARD_PERIODS.includes(period)) {
    throw new ApiError(400, `Invalid period. Use one of: ${DASHBOARD_PERIODS.join(", ")}`);
  }

  const { start, end, unit } = periodRange(period);
  const duration = end.getTime() - start.getTime();
  const previousStart = new Date(start.getTime() - duration);
  const buckets = buildBuckets(period, start, end, unit);

  const [
    chartRows,
    currentPeriodProjects,
    previousPeriodProjects,
    statusRows,
    categoryBreakdown,
    recentPortfolios,
    portfolioProjects,
    portfolioCategories,
    published,
    drafts,
    featured,
    bestProjects,
    insights,
    insightCategories,
    clients,
    messages,
  ] = await Promise.all([
    Portfolio.aggregate<{ _id: string; projects: number; published: number; completed: number }>([
      { $match: { createdAt: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: { $dateToString: { date: "$createdAt", format: dateFormat(unit), timezone: TIMEZONE } },
          projects: { $sum: 1 },
          published: { $sum: { $cond: [{ $eq: ["$visibility", "published"] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ["$projectStatus", "completed"] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Portfolio.countDocuments({ createdAt: { $gte: start, $lt: end } }),
    Portfolio.countDocuments({ createdAt: { $gte: previousStart, $lt: start } }),
    Portfolio.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$projectStatus", count: { $sum: 1 } } },
    ]),
    Portfolio.aggregate<{ categoryId: unknown; name: string; count: number; published: number }>([
      { $unwind: "$category" },
      { $group: { _id: "$category", count: { $sum: 1 }, published: { $sum: { $cond: [{ $eq: ["$visibility", "published"] }, 1, 0] } } } },
      { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
      { $unwind: "$category" },
      { $project: { _id: 0, categoryId: "$_id", name: "$category.name", count: 1, published: 1 } },
      { $sort: { count: -1, name: 1 } },
      { $limit: 6 },
    ]),
    Portfolio.find()
      .select("title slug featureImage category visibility projectStatus isFeatured isBestProject createdAt")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Portfolio.countDocuments(),
    Category.countDocuments(),
    Portfolio.countDocuments({ visibility: "published" }),
    Portfolio.countDocuments({ visibility: "draft" }),
    Portfolio.countDocuments({ isFeatured: true }),
    Portfolio.countDocuments({ isBestProject: true }),
    Insight.countDocuments(),
    InsightCategory.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Message.countDocuments(),
  ]);

  const byKey = new Map(chartRows.map((row) => [row._id, row]));
  const chart = buckets.map((bucket) => ({
    ...bucket,
    projects: byKey.get(bucket.key)?.projects || 0,
    published: byKey.get(bucket.key)?.published || 0,
    completed: byKey.get(bucket.key)?.completed || 0,
  }));
  const statusMap = new Map(statusRows.map((row) => [row._id, row.count]));

  return ApiResponse(res, 200, "Portfolio dashboard fetched successfully", {
    period,
    range: { start, end, timezone: TIMEZONE },
    chart,
    changes: { projects: percentageChange(currentPeriodProjects, previousPeriodProjects) },
    statusBreakdown: ["completed", "ongoing", "maintenance", "upcoming"].map((status) => ({
      status,
      count: statusMap.get(status) || 0,
    })),
    categoryBreakdown,
    recentPortfolios,
    counts: {
      portfolioProjects,
      portfolioCategories,
      published,
      drafts,
      featured,
      bestProjects,
      insights,
      insightCategories,
      clients,
      messages,
    },
  });
});
