// Compatibility entry point for the remaining order/review modules.
// Portfolio CRUD uses portfolio.model.ts directly.
export {
  Portfolio as Product,
  Portfolio,
  type IPortfolio as IProduct,
  type IPortfolio,
} from "./portfolio.model";

export const PRODUCT_UNITS = ["pcs"] as const;
export type ProductUnit = (typeof PRODUCT_UNITS)[number];
