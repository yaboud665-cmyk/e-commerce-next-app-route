import { Suspense } from "react";
import { PageLoader } from "@/components/ui/loader";
import { ProductsExplorer } from "./products-explorer";

export const metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading products…" />}>
      <ProductsExplorer />
    </Suspense>
  );
}
