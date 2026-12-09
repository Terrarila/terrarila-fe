import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { PortfolioGroups } from "@/components/landing/portfolio-groups";
import { groupPortfolio } from "@/lib/portfolio-groups";
import type { PortfolioCategory, PortfolioEntry } from "@/lib/product-types";
vi.mock("@/components/shared/shop-contact-actions", () => ({
  ContactActions: () => null,
}));
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));
const vertical: PortfolioCategory = {
  id: "vertical",
  slug: "vertical",
  name: "Bể hình chữ nhật đứng",
  sortOrder: 0,
};
const mini: PortfolioCategory = {
  id: "mini",
  slug: "mini",
  name: "Bể mini",
  sortOrder: 3,
};
const entry = (
  id: string,
  category: PortfolioCategory | null,
): PortfolioEntry => ({
  id,
  slug: id,
  name: `Mẫu ${id}`,
  description: "",
  images: [],
  highlightImageUrl: null,
  sourceProductId: null,
  categoryId: category?.id,
  category,
});
describe("Portfolio category groups", () => {
  it("uses API category order, hides empty groups, preserves item order and keeps unclassified entries", () => {
    const entries = [
      entry("mini-1", mini),
      entry("stand-2", vertical),
      entry("unknown", null),
      entry("stand-1", vertical),
    ];
    const groups = groupPortfolio(entries, [
      mini,
      { ...vertical, id: "empty", name: "Empty" },
      vertical,
    ]);
    expect(groups.map((g) => g.name)).toEqual([
      vertical.name,
      mini.name,
      "Chưa phân loại",
    ]);
    expect(groups[0].entries.map((e) => e.id)).toEqual(["stand-2", "stand-1"]);
    render(<PortfolioGroups groups={groups} />);
    expect(
      within(screen.getByRole("region", { name: mini.name })).getByRole(
        "heading",
        { name: "Mẫu mini-1" },
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Empty" }),
    ).not.toBeInTheDocument();
  });
  it("falls back to embedded API categories when category loading fails", () => {
    expect(groupPortfolio([entry("one", mini)], [])[0].name).toBe(mini.name);
    expect(
      groupPortfolio(
        [{ ...entry("other", null), categoryId: "missing" }],
        [],
      )[0].name,
    ).toBe("Chưa phân loại");
  });
  it("limits each group to four preview cards and includes all cards in the gallery", () => {
    const groups = groupPortfolio(
      Array.from({ length: 6 }, (_, i) => entry(String(i), vertical)),
      [vertical],
    );
    const { rerender } = render(<PortfolioGroups groups={groups} />);
    expect(screen.getAllByRole("article")).toHaveLength(4);
    rerender(<PortfolioGroups groups={groups} gallery />);
    expect(screen.getAllByRole("article")).toHaveLength(6);
  });
});
