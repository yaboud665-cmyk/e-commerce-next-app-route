"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { Section, SectionHeading } from "@/components/ui/section";
import { categoriesService, subcategoryParentId } from "@/lib/services/categories";
import { useAsyncData } from "@/lib/use-async-data";

export default function CategoriesPage() {
  const [reloadKey, setReloadKey] = useState(0);

  const categories = useAsyncData(() => categoriesService.list({ limit: 40 }), [reloadKey]);
  const subcategories = useAsyncData(
    () => categoriesService.listSubcategories({ limit: 40 }),
    [reloadKey],
  );

  const categoryList = categories.data?.data ?? [];
  const subcategoryList = subcategories.data?.data ?? [];

  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="container-px py-8">
          <nav className="flex items-center gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span>/</span>
            <span className="text-foreground">Categories</span>
          </nav>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Categories</h1>
          <p className="mt-1 text-sm text-muted">
            Browse our departments and find exactly what you need.
          </p>
        </div>
      </div>

      <Section>
        <SectionHeading title="Shop by category" subtitle="Pick a department to explore its products" />

        {categories.error ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-center">
            <p className="text-sm text-red-600">{categories.error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-4 rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Try again
            </button>
          </div>
        ) : categories.loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-48 animate-pulse rounded-2xl bg-gray-100" />
            ))}
          </div>
        ) : categoryList.length === 0 ? (
          <EmptyState
            title="No categories found"
            description="There are no categories available right now."
            icon="🗂️"
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categoryList.map((category) => (
              <Link
                key={category._id}
                href={`/categories/${category._id}`}
                className="group overflow-hidden rounded-2xl border border-line bg-white p-3 text-center transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
              >
                <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-xl bg-surface">
                  {category.image && (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <p className="mt-3 text-sm font-semibold text-foreground transition group-hover:text-brand-600">
                  {category.name}
                </p>
              </Link>
            ))}
          </div>
        )}
      </Section>

      {subcategoryList.length > 0 && (
        <Section className="bg-surface">
          <SectionHeading
            title="Popular subcategories"
            subtitle="Jump straight to a specific collection"
          />
          <div className="flex flex-wrap gap-2">
            {subcategoryList.map((subcategory) => (
              <Link
                key={subcategory._id}
                href={`/categories/${subcategoryParentId(subcategory)}`}
                className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-foreground transition hover:border-brand-500 hover:text-brand-600"
              >
                {subcategory.name}
              </Link>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
