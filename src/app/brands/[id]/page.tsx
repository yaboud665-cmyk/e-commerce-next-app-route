"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { GridSkeleton, PageLoader } from "@/components/ui/loader";
import { Pagination } from "@/components/ui/pagination";
import { ProductCard } from "@/components/ui/product-card";
import { formatNumber } from "@/lib/format";
import { brandsService } from "@/lib/services/brands";
import { productsService } from "@/lib/services/products";
import { useAsyncData } from "@/lib/use-async-data";

const LIMIT = 12;

export default function BrandDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const brand = useAsyncData(() => brandsService.getById(id), [id, reloadKey]);
  const products = useAsyncData(
    () => productsService.list({ brand: id, page, limit: LIMIT }),
    [id, page, reloadKey],
  );

  const currentBrand = brand.data?.data;
  const productList = products.data?.data ?? [];
  const totalPages = products.data?.metadata?.numberOfPages ?? 1;

  if (brand.loading) {
    return <PageLoader label="Loading brand…" />;
  }

  if (brand.error || !currentBrand) {
    return (
      <div className="container-px py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-8 text-center">
          <p className="text-sm text-red-600">{brand.error ?? "Brand not found."}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Try again
            </button>
            <Link
              href="/brands"
              className="rounded-full border border-line px-5 py-2 text-sm font-medium text-foreground transition hover:border-brand-500 hover:text-brand-600"
            >
              All brands
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="container-px py-8">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span>/</span>
            <Link href="/brands" className="hover:text-brand-600">
              Brands
            </Link>
            <span>/</span>
            <span className="truncate text-foreground">{currentBrand.name}</span>
          </nav>

          <div className="mt-4 flex items-center gap-4">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white p-3">
              {currentBrand.image ? (
                <Image
                  src={currentBrand.image}
                  alt={currentBrand.name}
                  fill
                  sizes="80px"
                  className="object-contain"
                />
              ) : (
                <span className="text-2xl font-bold text-brand-600">
                  {currentBrand.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{currentBrand.name}</h1>
              <p className="mt-1 text-sm text-muted">
                {formatNumber(products.data?.results ?? 0)} products
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-px py-8">
        {products.error ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-center">
            <p className="text-sm text-red-600">{products.error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-4 rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Try again
            </button>
          </div>
        ) : products.loading ? (
          <GridSkeleton count={LIMIT} />
        ) : productList.length === 0 ? (
          <EmptyState
            title="No products found"
            description="This brand has no products yet."
            icon="📦"
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {productList.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {!products.loading && !products.error && productList.length > 0 && (
          <div className="mt-8">
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}
