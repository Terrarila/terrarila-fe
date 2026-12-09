import type { PortfolioCategory, PortfolioEntry } from "./product-types";
export type PortfolioGroup = {
  id: string;
  name: string;
  entries: PortfolioEntry[];
};
export function groupPortfolio(
  entries: PortfolioEntry[],
  categories: PortfolioCategory[],
): PortfolioGroup[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  for (const entry of entries)
    if (entry.category && !byId.has(entry.category.id))
      byId.set(entry.category.id, entry.category);
  const members = new Map<string, PortfolioEntry[]>();
  const unclassified: PortfolioEntry[] = [];
  for (const entry of entries) {
    const id = entry.categoryId ?? entry.category?.id;
    if (id && byId.has(id)) {
      const group = members.get(id) ?? [];
      group.push(entry);
      members.set(id, group);
    } else unclassified.push(entry);
  }
  const groups = [...byId.values()]
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
    .flatMap((category) => {
      const items = members.get(category.id);
      return items?.length
        ? [{ id: category.id, name: category.name, entries: items }]
        : [];
    });
  if (unclassified.length)
    groups.push({
      id: "unclassified",
      name: "Chưa phân loại",
      entries: unclassified,
    });
  return groups;
}
