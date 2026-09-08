// Legacy controller aliases for older integrations using Product naming.
export {
  getPortfolios as getProducts,
  getPortfolio as getProduct,
  createPortfolio as createProduct,
  updatePortfolio as updateProduct,
  deletePortfolio as deleteProduct,
} from "./portfolio.controller";
