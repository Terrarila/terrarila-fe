export type PortfolioCategory = {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
};
export type ProductImage = { url: string; alt: string };
export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  images: ProductImage[];
  highlightImageUrl: string | null;
  priceVnd: number | null;
  availability: "available" | "unavailable" | "inquiry";
};
export type PortfolioEntry = Pick<
  Product,
  "id" | "slug" | "name" | "description" | "images" | "highlightImageUrl"
> & {
  sourceProductId: string | null;
  categoryId?: string | null;
  category?: PortfolioCategory | null;
};
export type TerrariumItem = {
  id: string;
  name: string;
  description: string;
  href?: string;
  price?: string;
  imageUrl?: string | null;
  imageAlt?: string;
  highlightImageUrl?: string | null;
};
