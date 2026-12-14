"use client";
import ReactPaginate from "react-paginate";
import { portfolioHref } from "@/lib/portfolio-listing";
import styles from "./portfolio-catalog.module.css";
export function PortfolioPagination({
  category,
  page,
  pageCount,
  onPageChange,
}: {
  category: string;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  if (pageCount < 2) return null;
  return (
    <nav aria-label="Phân trang bể đã làm">
      <ReactPaginate
        pageCount={pageCount}
        forcePage={page - 1}
        onPageChange={({ selected }) => onPageChange(selected + 1)}
        disableInitialCallback
        pageRangeDisplayed={3}
        marginPagesDisplayed={1}
        previousLabel="←"
        nextLabel="→"
        previousAriaLabel="Trang trước"
        nextAriaLabel="Trang sau"
        ariaLabelBuilder={(page) => `Trang ${page}`}
        breakLabel="…"
        breakAriaLabels={{
          forward: "Các trang tiếp theo",
          backward: "Các trang trước",
        }}
        hrefBuilder={(page) => portfolioHref(category, page)}
        hrefAllControls
        containerClassName={styles.pagination}
        activeClassName={styles.activePage}
        disabledClassName={styles.disabledPage}
      />
    </nav>
  );
}
