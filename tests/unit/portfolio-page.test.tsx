import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PortfolioPage from "@/app/be-da-lam/page";
import { loadPortfolio, loadPortfolioCategories } from "@/lib/product-catalog";
const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("@/lib/product-catalog", () => ({
  loadPortfolio: vi.fn(),
  loadPortfolioCategories: vi.fn(),
}));
vi.mock("@/components/landing/site-header", () => ({ SiteHeader: () => null }));
vi.mock("@/components/landing/landing-sections", () => ({
  SiteFooter: () => null,
}));
vi.mock("@/lib/shop-contacts", () => ({ shopSocialContacts: () => [] }));
vi.mock("@/components/portfolio/portfolio-browser", () => ({
  PortfolioBrowser: ({
    items,
    filters,
  }: {
    items: unknown[];
    filters: unknown[];
  }) => (
    <div data-testid="catalog">
      {items.length} bể / {filters.length} nhóm
    </div>
  ),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
it("loads the Portfolio and categories and preserves embedded category fallback if category API fails", async () => {
  vi.mocked(loadPortfolio).mockResolvedValue([
    {
      id: "one",
      slug: "one",
      name: "Mẫu",
      description: "",
      images: [],
      highlightImageUrl: null,
      sourceProductId: null,
      category: { id: "mini", slug: "mini", name: "Bể mini", sortOrder: 3 },
    },
  ]);
  vi.mocked(loadPortfolioCategories).mockRejectedValue(
    new Error("API_UNAVAILABLE"),
  );
  render(await PortfolioPage());
  expect(
    screen.getByRole("heading", { level: 1, name: "Bể đã làm" }),
  ).toBeInTheDocument();
  expect(screen.getByTestId("catalog")).toHaveTextContent("1 bể / 1 nhóm");
});
it("shows a retry action instead of silently pretending an API outage is an empty collection", async () => {
  vi.mocked(loadPortfolio).mockRejectedValue(new Error("API_UNAVAILABLE"));
  vi.mocked(loadPortfolioCategories).mockResolvedValue([]);
  render(await PortfolioPage());
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Chưa tải được danh sách bể",
  );
  expect(screen.queryByTestId("catalog")).not.toBeInTheDocument();
  await userEvent
    .setup()
    .click(screen.getByRole("button", { name: "Thử lại" }));
  expect(refresh).toHaveBeenCalledOnce();
});
