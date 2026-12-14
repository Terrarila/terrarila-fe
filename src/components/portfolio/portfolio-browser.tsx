"use client";
import { useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  portfolioHref,
  portfolioPage,
  type PortfolioFilter,
  type PortfolioListingItem,
} from "@/lib/portfolio-listing";
import { PortfolioCard, type PortfolioContact } from "./portfolio-card";
import { PortfolioPagination } from "./portfolio-pagination";
import styles from "./portfolio-catalog.module.css";

export function PortfolioBrowser({
  items,
  filters,
  contacts,
}: {
  items: PortfolioListingItem[];
  filters: PortfolioFilter[];
  contacts: PortfolioContact[];
}) {
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const listing = portfolioPage(items, category, params.get("page"));
  const top = useRef<HTMLElement>(null);
  function navigate(category: string, page = 1) {
    window.history.pushState(null, "", portfolioHref(category, page));
    top.current?.scrollIntoView({ block: "start" });
  }
  return (
    <section
      ref={top}
      className={styles.catalog}
      aria-label="Danh sách bể đã làm"
    >
      <div className={styles.filterPanel}>
        <div className={styles.filterHeading}>
          <h2>Lọc theo dạng bể</h2>
          {category ? (
            <button className={styles.clear} onClick={() => navigate("")}>
              Xoá bộ lọc
            </button>
          ) : null}
        </div>
        <div className={styles.filters} role="group" aria-label="Dạng bể">
          {[{ slug: "", name: "Tất cả", count: items.length }, ...filters].map(
            (filter) => (
              <button
                key={filter.slug}
                type="button"
                aria-pressed={category === filter.slug}
                onClick={() => navigate(filter.slug)}
              >
                {filter.name}
                <span>{filter.count}</span>
              </button>
            ),
          )}
        </div>
      </div>
      <div className={styles.results} role="status" aria-live="polite">
        <p>
          {listing.total} bể đã làm
          {category
            ? ` · ${filters.find((filter) => filter.slug === category)?.name ?? "Dạng bể không tồn tại"}`
            : ""}
        </p>
        {listing.total > 0 ? (
          <span>
            Trang {listing.page} / {listing.pageCount}
          </span>
        ) : null}
      </div>
      {listing.items.length ? (
        <div className={styles.grid}>
          {listing.items.map((item) => (
            <PortfolioCard key={item.id} item={item} contacts={contacts} />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <h2>
            {items.length
              ? "Chưa có bể trong nhóm này"
              : "Shop đang cập nhật bể đã làm"}
          </h2>
          <p>
            Bạn có thể xem những bể đã làm khác hoặc nhắn Petite Terre để trao
            đổi.
          </p>
          <button type="button" onClick={() => navigate("")}>
            Xem tất cả bể
          </button>
        </div>
      )}
      <PortfolioPagination
        category={category}
        page={listing.page}
        pageCount={listing.pageCount}
        onPageChange={(page) => navigate(category, page)}
      />
    </section>
  );
}
