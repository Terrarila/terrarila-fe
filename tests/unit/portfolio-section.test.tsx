import { expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { PortfolioSection } from "@/components/landing/landing-sections";
import { loadPortfolio } from "@/lib/product-catalog";
import type { PortfolioEntry } from "@/lib/product-types";
vi.mock("@/lib/product-catalog", () => ({
  loadPortfolio: vi.fn(),
  loadProducts: vi.fn(),
}));
vi.mock("@/components/shared/shop-contact-actions", () => ({
  ContactActions: () => null,
}));
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));
it("shows at most eight tanks in API order and links to the full Portfolio page", async () => {
  const entries: PortfolioEntry[] = Array.from({ length: 10 }, (_, i) => ({
    id: String(i),
    slug: `tank-${i}`,
    name: `Bể ${i + 1}`,
    description: "",
    images: [],
    highlightImageUrl: null,
    sourceProductId: null,
    categoryId: i % 2 ? "mini" : "cubic",
    category: {
      id: i % 2 ? "mini" : "cubic",
      slug: i % 2 ? "mini" : "cubic",
      name: i % 2 ? "Bể mini" : "Bể vuông cubic",
      sortOrder: i % 2,
    },
  }));
  vi.mocked(loadPortfolio).mockResolvedValue(entries);
  render(await PortfolioSection());
  const preview = screen.getAllByRole("article");
  expect(preview).toHaveLength(8);
  expect(
    preview.map((card) => within(card).getByRole("heading").textContent),
  ).toEqual(entries.slice(0, 8).map((entry) => entry.name));
  expect(
    screen.getByRole("link", { name: "Xem tất cả bể đã làm →" }),
  ).toHaveAttribute("href", "/be-da-lam");
  expect(
    screen.queryByRole("heading", { name: "Bể 9" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Bể mini" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Bể vuông cubic" }),
  ).not.toBeInTheDocument();
});
it("shows an empty state when no tanks have been published", async () => {
  vi.mocked(loadPortfolio).mockResolvedValue([]);
  render(await PortfolioSection());
  expect(
    screen.getByText("Shop đang cập nhật những bể đã làm."),
  ).toBeInTheDocument();
  expect(screen.queryByRole("article")).not.toBeInTheDocument();
});
it("shows the existing error state when Portfolio cannot be loaded", async () => {
  vi.mocked(loadPortfolio).mockRejectedValue(new Error("API_UNAVAILABLE"));
  render(await PortfolioSection());
  expect(
    screen.getByText("Chưa tải được Portfolio. Vui lòng thử lại sau."),
  ).toBeInTheDocument();
  expect(screen.queryByRole("article")).not.toBeInTheDocument();
});
