import type { Product } from "./types";

export function formatPrice(value: number | undefined | null): string {
  if (value === undefined || value === null) return "—";
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value)} EGP`;
}

export function formatNumber(value: number | undefined | null): string {
  if (value === undefined || value === null) return "0";
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatDate(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function discountPercent(product: Pick<Product, "price" | "priceAfterDiscount">): number {
  if (!product.priceAfterDiscount || product.priceAfterDiscount >= product.price) return 0;
  return Math.round(((product.price - product.priceAfterDiscount) / product.price) * 100);
}

export function finalPrice(product: Pick<Product, "price" | "priceAfterDiscount">): number {
  return product.priceAfterDiscount && product.priceAfterDiscount < product.price
    ? product.priceAfterDiscount
    : product.price;
}

/** Collapses whitespace/newlines that come back in product descriptions. */
export function cleanText(value: string | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}
