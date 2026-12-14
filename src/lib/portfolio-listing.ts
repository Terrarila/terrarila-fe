import { portfolioCard } from "./product-presentation";
import type {
  PortfolioCategory,
  PortfolioEntry,
  TerrariumItem,
} from "./product-types";

export const PORTFOLIO_PAGE_SIZE = 12;
export const UNCLASSIFIED_CATEGORY = "__unclassified";
export type PortfolioListingItem = Omit<TerrariumItem, "price"> & {
  categorySlug: string;
  categoryName: string | null;
};
export type PortfolioFilter = { slug: string; name: string; count: number };

// Only public presentation fields cross the client boundary. Prices are deliberately omitted.
export function portfolioListingItems(
  entries: PortfolioEntry[],
): PortfolioListingItem[] {
  return entries.map((entry) => ({
    ...portfolioCard(entry),
    categorySlug: entry.category?.slug ?? UNCLASSIFIED_CATEGORY,
    categoryName: entry.category?.name ?? null,
  }));
}
export function portfolioFilters(
  entries: PortfolioEntry[],
  categories: PortfolioCategory[],
): PortfolioFilter[] {
  const merged = new Map(
    categories.map((category) => [category.slug, category]),
  );
  for (const entry of entries)
    if (entry.category && !merged.has(entry.category.slug))
      merged.set(entry.category.slug, entry.category);
  const counts = new Map<string, number>();
  for (const entry of entries) {
    const slug = entry.category?.slug ?? UNCLASSIFIED_CATEGORY;
    counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  const filters = [...merged.values()]
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
    .map((category) => ({
      slug: category.slug,
      name: category.name,
      count: counts.get(category.slug) ?? 0,
    }));
  if (counts.has(UNCLASSIFIED_CATEGORY))
    filters.push({
      slug: UNCLASSIFIED_CATEGORY,
      name: "Chưa phân loại",
      count: counts.get(UNCLASSIFIED_CATEGORY)!,
    });
  return filters;
}
export function portfolioPage(
  items: PortfolioListingItem[],
  category: string,
  rawPage: string | null,
) {
  const filtered = category
    ? items.filter((item) => item.categorySlug === category)
    : items;
  const pageCount = Math.max(
    1,
    Math.ceil(filtered.length / PORTFOLIO_PAGE_SIZE),
  );
  const requested = rawPage && /^[1-9]\d*$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(requested)
    ? Math.min(requested, pageCount)
    : 1;
  return {
    items: filtered.slice(
      (page - 1) * PORTFOLIO_PAGE_SIZE,
      page * PORTFOLIO_PAGE_SIZE,
    ),
    total: filtered.length,
    page,
    pageCount,
  };
}
export function portfolioHref(category: string, page = 1) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  return `/be-da-lam${params.size ? `?${params}` : ""}`;
}
