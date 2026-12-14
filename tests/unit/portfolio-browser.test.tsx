import { beforeEach, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PortfolioBrowser } from "@/components/portfolio/portfolio-browser";
import {
  portfolioFilters,
  portfolioHref,
  portfolioListingItems,
  portfolioPage,
  UNCLASSIFIED_CATEGORY,
} from "@/lib/portfolio-listing";
import type { PortfolioCategory, PortfolioEntry } from "@/lib/product-types";
vi.mock("next/navigation", async () => {
  const { useSyncExternalStore } = await import("react");
  return {
    useSearchParams: () =>
      new URLSearchParams(
        useSyncExternalStore(
          (listener) => {
            window.addEventListener("popstate", listener);
            return () => window.removeEventListener("popstate", listener);
          },
          () => window.location.search,
          () => "",
        ),
      ),
  };
});
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));
const categories: PortfolioCategory[] = [
  { id: "cubic", slug: "cubic", name: "Bể vuông cubic", sortOrder: 2 },
  { id: "mini", slug: "mini", name: "Bể mini", sortOrder: 3 },
];
const entries: PortfolioEntry[] = Array.from({ length: 26 }, (_, i) => ({
  id: `item-${i}`,
  slug: `mau-${i}`,
  name: `Bể mẫu ${i + 1}`,
  description: "Mẫu terrarium thử nghiệm",
  images: [{ url: "/assets/test.webp", alt: `Ảnh bể ${i + 1}` }],
  highlightImageUrl: null,
  sourceProductId: i === 0 ? null : `item-${i}`,
  categoryId: categories[i % 2].id,
  category: categories[i % 2],
}));
const contacts = [
  { label: "Messenger", href: "https://m.me/1417505371445202" },
  { label: "Instagram", href: "https://www.instagram.com/petiteterra_/" },
];
const mount = () =>
  render(
    <PortfolioBrowser
      items={portfolioListingItems(entries)}
      filters={portfolioFilters(entries, categories)}
      contacts={contacts}
    />,
  );
beforeEach(() => {
  window.history.replaceState(null, "", "/be-da-lam");
  const push = window.history.pushState.bind(window.history);
  vi.spyOn(window.history, "pushState").mockImplementation((...args) => {
    push(...args);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
});
it("renders twelve public cards, product detail links and two contact icons per card without prices", () => {
  mount();
  const cards = screen.getAllByRole("article");
  expect(cards).toHaveLength(12);
  expect(
    within(cards[0]).queryByRole("link", { name: /Xem chi tiết/ }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Xem chi tiết Bể mẫu 2" }),
  ).toHaveAttribute("href", "/products/mau-1#top");
  for (const card of cards) {
    expect(
      within(card).getByRole("link", { name: /qua Messenger/ }),
    ).toHaveAttribute("href", contacts[0].href);
    expect(
      within(card).getByRole("link", { name: /qua Instagram/ }),
    ).toHaveAttribute("href", contacts[1].href);
  }
  expect(screen.queryByText(/₫|VND/)).not.toBeInTheDocument();
});
it("paginates with react-paginate and category changes reset the page to one", async () => {
  const user = userEvent.setup();
  mount();
  await user.click(screen.getByLabelText("Trang sau"));
  expect(window.location.search).toBe("?page=2");
  expect(
    screen.getByRole("heading", { name: "Bể mẫu 13" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Bể mẫu 1" }),
  ).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /^Bể mini/ }));
  expect(window.location.search).toBe("?category=mini");
  expect(screen.getByRole("status")).toHaveTextContent("13 bể đã làm");
  expect(screen.getByRole("heading", { name: "Bể mẫu 2" })).toBeInTheDocument();
  await user.click(screen.getByLabelText("Trang sau"));
  expect(window.location.search).toBe("?category=mini&page=2");
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(
    screen.getByRole("heading", { name: "Bể mẫu 26" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Xoá bộ lọc" }));
  expect(window.location.search).toBe("");
  expect(screen.getAllByRole("article")).toHaveLength(12);
});
it("restores category and page from URL/back-forward state and clamps out-of-range pages", () => {
  window.history.replaceState(null, "", "/be-da-lam?category=mini&page=999");
  mount();
  expect(screen.getByRole("status")).toHaveTextContent("Trang 2 / 2");
  expect(screen.getAllByRole("article")).toHaveLength(1);
  act(() => {
    window.history.replaceState(null, "", "/be-da-lam?category=cubic");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  expect(
    screen.getByRole("button", { name: /^Bể vuông cubic/ }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("heading", { name: "Bể mẫu 1" })).toBeInTheDocument();
});
it("shows an unknown/empty category safely and can clear it", async () => {
  window.history.replaceState(null, "", "/be-da-lam?category=missing");
  mount();
  expect(screen.queryByRole("article")).not.toBeInTheDocument();
  expect(
    screen.getByRole("heading", { name: "Chưa có bể trong nhóm này" }),
  ).toBeInTheDocument();
  await userEvent
    .setup()
    .click(screen.getByRole("button", { name: "Xem tất cả bể" }));
  expect(screen.getAllByRole("article")).toHaveLength(12);
});
it("keeps unclassified items, category fallback/order and invalid page inputs safe", () => {
  const manual = {
    ...entries[0],
    category: null,
    categoryId: null,
    priceVnd: 900000,
    purchasePriceVnd: 800000,
  };
  const filters = portfolioFilters([manual, entries[1]], []);
  expect(filters.map((f) => f.slug)).toEqual(["mini", UNCLASSIFIED_CATEGORY]);
  const items = portfolioListingItems([manual]);
  expect(items[0]).not.toHaveProperty("price");
  expect(items[0]).not.toHaveProperty("priceVnd");
  expect(items[0]).not.toHaveProperty("purchasePriceVnd");
  for (const page of ["-2", "abc", "1.5", "99999999999999999999999999999"])
    expect(portfolioPage(items, "", page).page).toBe(1);
  expect(portfolioHref("mini", 2)).toBe("/be-da-lam?category=mini&page=2");
  expect(portfolioHref("", 1)).toBe("/be-da-lam");
});
