import Image from "next/image";
import Link from "next/link";
import { ContactAction } from "@/components/landing/landing-actions";
import type { PortfolioListingItem } from "@/lib/portfolio-listing";
import styles from "./portfolio-catalog.module.css";
export type PortfolioContact = { label: string; href: string };
export function PortfolioCard({
  item,
  contacts,
}: {
  item: PortfolioListingItem;
  contacts: PortfolioContact[];
}) {
  const details = (
    <>
      <div className={styles.image}>
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.imageAlt || item.name}
            fill
            sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw"
            unoptimized={/^https?:\/\//.test(item.imageUrl)}
          />
        ) : (
          <span>Ảnh đang được cập nhật</span>
        )}
        {item.imageUrl && item.highlightImageUrl ? (
          <Image
            className={styles.highlight}
            src={item.highlightImageUrl}
            alt=""
            fill
            sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw"
            unoptimized={/^https?:\/\//.test(item.highlightImageUrl)}
          />
        ) : null}
      </div>
      <div className={styles.cardCopy}>
        {item.categoryName ? (
          <span className={styles.badge}>{item.categoryName}</span>
        ) : null}
        <h2>{item.name}</h2>
        <p>{item.description}</p>
      </div>
    </>
  );
  return (
    <article className={styles.card}>
      {item.href ? (
        <Link
          className={styles.details}
          href={`${item.href}#top`}
          aria-label={`Xem chi tiết ${item.name}`}
        >
          {details}
        </Link>
      ) : (
        <div className={styles.details}>{details}</div>
      )}
      <div className={styles.contactRow}>
        <span>Liên hệ</span>
        <div className={styles.contacts}>
          {(["Messenger", "Instagram"] as const).map((channel) => (
            <ContactAction
              key={channel}
              channel={channel}
              href={contacts.find((contact) => contact.label === channel)?.href}
              product={item.name}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
