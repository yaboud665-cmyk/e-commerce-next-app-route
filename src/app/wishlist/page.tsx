"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { EmptyState } from "@/components/ui/empty-state";
import { GridSkeleton } from "@/components/ui/loader";
import { ProductCard } from "@/components/ui/product-card";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchWishlist } from "@/store/slices/wishlistSlice";

export default function Page() {
  return (
    <AuthGuard>
      <WishlistContent />
    </AuthGuard>
  );
}

function WishlistContent() {
  const dispatch = useAppDispatch();
  const wishlist = useAppSelector((state) => state.wishlist);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const isLoading = wishlist.status === "loading" && wishlist.items.length === 0;
  const isEmpty = wishlist.items.length === 0;

  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="container-px py-8">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">My wishlist</h1>
          <p className="mt-1 text-sm text-muted">
            {wishlist.count} {wishlist.count === 1 ? "item" : "items"} saved
          </p>
        </div>
      </div>

      <div className="container-px py-10">
        {isLoading ? (
          <GridSkeleton count={8} />
        ) : isEmpty ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Save products you love and find them here later."
            icon="❤️"
            action={
              <Link
                href="/products"
                className="inline-block rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Browse products
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {wishlist.items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
