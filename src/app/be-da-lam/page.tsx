import { PortfolioRetry } from "@/components/portfolio/portfolio-retry";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/landing-sections";
import { PortfolioBrowser } from "@/components/portfolio/portfolio-browser";
import { loadPortfolio, loadPortfolioCategories } from "@/lib/product-catalog";
import {
  portfolioFilters,
  portfolioListingItems,
} from "@/lib/portfolio-listing";
import { shopSocialContacts } from "@/lib/shop-contacts";
import type { PortfolioCategory, PortfolioEntry } from "@/lib/product-types";
import styles from "@/components/portfolio/portfolio-catalog.module.css";
export const metadata: Metadata = {
  title: "Bể đã làm · Petite Terre",
  description:
    "Khám phá những bể terrarium Petite Terre đã làm. Lọc theo dáng bể và trao đổi với shop qua Messenger hoặc Instagram.",
};
export const dynamic = "force-dynamic";
export default async function PortfolioPage() {
  let entries: PortfolioEntry[] = [];
  let categories: PortfolioCategory[] = [];
  let failed = false;
  try {
    [entries, categories] = await Promise.all([
      loadPortfolio(),
      loadPortfolioCategories().catch(() => []),
    ]);
  } catch {
    failed = true;
  }
  return (
    <>
      <SiteHeader />
      <main id="top" className={styles.page}>
        <div className={styles.content}>
          <nav className={styles.breadcrumb} aria-label="Đường dẫn">
            <Link href="/">Trang chủ</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Bể đã làm</span>
          </nav>
          <header className={styles.heading}>
            <h1>Bể đã làm</h1>
            <p>
              Những khu vườn nhỏ được Petite Terre chăm chút. Chọn một dáng bể
              bạn yêu thích và cùng chúng mình trao đổi thêm.
            </p>
          </header>
          {failed ? (
            <div className={styles.empty} role="alert">
              <h2>Chưa tải được danh sách bể</h2>
              <p>Vui lòng tải lại trang hoặc thử lại sau.</p>
              <PortfolioRetry />
            </div>
          ) : (
            <Suspense fallback={<p role="status">Đang tải bộ lọc…</p>}>
              <PortfolioBrowser
                items={portfolioListingItems(entries)}
                filters={portfolioFilters(entries, categories)}
                contacts={shopSocialContacts()}
              />
            </Suspense>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
