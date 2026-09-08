export const PORTFOLIO_CATEGORY_ORDER = [
  "Full Stack",
  "Frontend",
  "Backend / API",
  "SaaS Product",
  "AI & Machine Learning",
  "AI & Automation",
  "AI Project",
  "Dashboard",
  "E-commerce",
  "Mobile App",
  "Plugin",
  "Extension",
  "UI/UX Design",
] as const;

const categoryPriority = new Map<string, number>(
  PORTFOLIO_CATEGORY_ORDER.map((name, index) => [name, index]),
);

export const comparePortfolioCategories = (
  first: { name: string },
  second: { name: string },
): number => {
  const firstPriority = categoryPriority.get(first.name);
  const secondPriority = categoryPriority.get(second.name);

  if (firstPriority !== undefined || secondPriority !== undefined) {
    return (
      (firstPriority ?? PORTFOLIO_CATEGORY_ORDER.length) -
      (secondPriority ?? PORTFOLIO_CATEGORY_ORDER.length)
    );
  }

  return first.name.localeCompare(second.name);
};
