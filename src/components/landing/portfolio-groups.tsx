import { TerrariumGrid } from "@/components/products/terrarium-card";
import { portfolioCard } from "@/lib/product-presentation";
import type { PortfolioGroup } from "@/lib/portfolio-groups";
import styles from "./portfolio-groups.module.css";
export function PortfolioGroups({
  groups,
  gallery = false,
}: {
  groups: PortfolioGroup[];
  gallery?: boolean;
}) {
  return (
    <div className={styles.groups}>
      {groups.map((group) => (
        <section
          key={group.id}
          aria-label={group.name}
          className={styles.group}
        >
          <h3 className={styles.title}>{group.name}</h3>
          <TerrariumGrid
            items={(gallery ? group.entries : group.entries.slice(0, 4)).map(
              portfolioCard,
            )}
            gallery={gallery}
          />
        </section>
      ))}
    </div>
  );
}
