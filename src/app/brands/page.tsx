"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { GridSkeleton } from "@/components/ui/loader";
import { Pagination } from "@/components/ui/pagination";
import { Section, SectionHeading } from "@/components/ui/section";
import { brandsService } from "@/lib/services/brands";
import { useAsyncData } from "@/lib/use-async-data";

const LIMIT = 12;

export default function BrandsPage() {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const { data, loading, error } = useAsyncData(
    () => brandsService.list({ page, limit: LIMIT }),
    [page, reloadKey],
  );

  const brands = data?.data ?? [];
  const totalPages = data?.metadata?.numberOfPages ?? 1;

  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="container-px py-8">
          <nav className="flex items-center gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span>/</span>
            <span className="text-foreground">Brands</span>
          </nav>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Brands</h1>
          <p className="mt-1 text-sm text-muted">Discover products from the brands you trust.</p>
        </div>
      </div>

      <Section>
        <SectionHeading title="Brands" subtitle="Browse all available brands in our store" />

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
        ) : brands.length === 0 ? (
          <EmptyState
            title="No brands found"
            description="There are no brands available right now."
            icon="🏷️"
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {brands.map((brand) => (
              <Link
                key={brand._id}
                href={`/brands/${brand._id}`}
                className="group flex flex-col items-center rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
              >
                <div className="relative flex h-24 w-full items-center justify-center">
                  {brand.image ? (
                    <Image
                      src={brand.image}
                      alt={brand.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-contain grayscale transition group-hover:grayscale-0"
                    />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-2xl font-bold text-brand-600">
                      {brand.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm font-semibold text-foreground transition group-hover:text-brand-600">
                  {brand.name}
                </p>
              </Link>
            ))}
          </div>
        )}

        {!loading && !error && brands.length > 0 && (
          <div className="mt-8">
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        )}
      </Section>
    </div>
  );
}
