"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { GridSkeleton } from "@/components/ui/loader";
import { Pagination } from "@/components/ui/pagination";
import { ProductCard } from "@/components/ui/product-card";
import { formatNumber } from "@/lib/format";
import { categoriesService } from "@/lib/services/categories";
import { productsService } from "@/lib/services/products";
import type { ProductQuery } from "@/lib/types";
import { useAsyncData } from "@/lib/use-async-data";

const SORT_OPTIONS: { label: string; value: string }[] = [
  { label: "Default", value: "" },
  { label: "Price: Low to High", value: "price" },
  { label: "Price: High to Low", value: "-price" },
  { label: "Best selling", value: "-sold" },
  { label: "Newest", value: "-createdAt" },
];

const LIMIT = 9;

export function ProductsExplorer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const keyword = searchParams.get("keyword") ?? "";
  const category = searchParams.get("category") ?? "";
  const brand = searchParams.get("brand") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [term, setTerm] = useState(keyword);
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);
  const [showFilters, setShowFilters] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [syncedFilters, setSyncedFilters] = useState({ keyword, minPrice, maxPrice });

  if (
    keyword !== syncedFilters.keyword ||
    minPrice !== syncedFilters.minPrice ||
    maxPrice !== syncedFilters.maxPrice
  ) {
    setSyncedFilters({ keyword, minPrice, maxPrice });
    setTerm(keyword);
    setMin(minPrice);
    setMax(maxPrice);
  }

  const updateParams = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
      });
      if (resetPage && !Object.prototype.hasOwnProperty.call(updates, "page")) {
        params.delete("page");
      }
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router, searchParams],
  );

  const query = useMemo<ProductQuery>(() => {
    const result: ProductQuery = { page, limit: LIMIT };
    if (keyword) result.keyword = keyword;
    if (category) result.category = category;
    if (brand) result.brand = brand;
    if (sort) result.sort = sort;
    const minValue = Number(minPrice);
    const maxValue = Number(maxPrice);
    if (minPrice !== "" && !Number.isNaN(minValue)) result["price[gte]"] = minValue;
    if (maxPrice !== "" && !Number.isNaN(maxValue)) result["price[lte]"] = maxValue;
    return result;
  }, [keyword, category, brand, sort, minPrice, maxPrice, page]);

  const { data, loading, error } = useAsyncData(
    () => productsService.list(query),
    [keyword, category, brand, sort, minPrice, maxPrice, page, reloadKey],
  );

  const categoriesData = useAsyncData(() => categoriesService.list({ limit: 40 }), [reloadKey]);

  const products = data?.data ?? [];
  const totalPages = data?.metadata?.numberOfPages ?? 1;
  const results = data?.results ?? 0;
  const hasFilters = Boolean(keyword || category || brand || sort || minPrice || maxPrice);

  const clearFilters = () => {
    setTerm("");
    setMin("");
    setMax("");
    router.push(pathname);
  };

  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="container-px py-8">
          <nav className="flex items-center gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span>/</span>
            <span className="text-foreground">Products</span>
          </nav>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">All products</h1>
          <p className="mt-1 text-sm text-muted">
            {loading ? "Loading products…" : `${formatNumber(results)} products available`}
          </p>
        </div>
      </div>

      <div className="container-px py-8">
        <button
          type="button"
          onClick={() => setShowFilters((value) => !value)}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-foreground transition hover:border-brand-500 hover:text-brand-600 lg:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          {showFilters ? "Hide filters" : "Filters"}
        </button>

        <div className="lg:grid lg:grid-cols-[16rem_1fr] lg:gap-8">
          <aside className={`${showFilters ? "block" : "hidden"} mb-6 lg:mb-0 lg:block`}>
            <div className="rounded-2xl border border-line bg-white p-5 lg:sticky lg:top-24">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  updateParams({ keyword: term.trim() || null });
                }}
                className="relative"
              >
                <input
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Search products…"
                  className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white"
                />
                <svg
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.2-3.2" />
                </svg>
              </form>

              <label htmlFor="sort" className="mt-5 block text-sm font-semibold text-foreground">
                Sort by
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(event) => updateParams({ sort: event.target.value || null })}
                className="mt-2 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none transition focus:border-brand-500"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <div className="mt-5">
                <p className="text-sm font-semibold text-foreground">Category</p>
                <div className="mt-2 space-y-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="category"
                      checked={category === ""}
                      onChange={() => updateParams({ category: null })}
                      className="accent-brand-600"
                    />
                    <span className={category === "" ? "font-semibold text-brand-600" : "text-foreground"}>
                      All categories
                    </span>
                  </label>
                  {categoriesData.loading
                    ? Array.from({ length: 6 }).map((_, index) => (
                        <div key={index} className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                      ))
                    : (categoriesData.data?.data ?? []).map((item) => (
                        <label key={item._id} className="flex cursor-pointer items-center gap-2 text-sm">
                          <input
                            type="radio"
                            name="category"
                            checked={category === item._id}
                            onChange={() => updateParams({ category: item._id })}
                            className="accent-brand-600"
                          />
                          <span
                            className={
                              category === item._id ? "font-semibold text-brand-600" : "text-foreground"
                            }
                          >
                            {item.name}
                          </span>
                        </label>
                      ))}
                </div>
              </div>

              <div className="mt-5">
                <p className="text-sm font-semibold text-foreground">Price (EGP)</p>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    value={min}
                    onChange={(event) => setMin(event.target.value)}
                    placeholder="Min"
                    className="h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm outline-none transition focus:border-brand-500 focus:bg-white"
                  />
                  <span className="text-muted">–</span>
                  <input
                    type="number"
                    min={0}
                    value={max}
                    onChange={(event) => setMax(event.target.value)}
                    placeholder="Max"
                    className="h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm outline-none transition focus:border-brand-500 focus:bg-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateParams({ minPrice: min.trim() || null, maxPrice: max.trim() || null })
                  }
                  className="mt-2 w-full rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                  Apply
                </button>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 w-full rounded-lg border border-line px-4 py-2 text-sm font-medium text-foreground transition hover:border-brand-500 hover:text-brand-600"
                >
                  Clear filters
                </button>
              )}
            </div>
          </aside>

          <div>
            {error ? (
              <div className="rounded-2xl border border-line bg-white p-8 text-center">
                <p className="text-sm text-red-600">{error}</p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="mt-4 rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                  Try again
                </button>
              </div>
            ) : loading ? (
              <GridSkeleton count={LIMIT} />
            ) : products.length === 0 ? (
              <EmptyState
                title="No products found"
                description="Try adjusting your filters or search terms."
                icon="🔍"
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}

            {!loading && !error && products.length > 0 && (
              <div className="mt-8">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onChange={(next) => updateParams({ page: String(next) }, false)}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
