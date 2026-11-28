"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { discountPercent, finalPrice, formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import { addToWishlist, removeFromWishlist } from "@/store/slices/wishlistSlice";
import { Spinner } from "./loader";
import { Rating } from "./rating";
import { useToast } from "./toast";

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { show } = useToast();
  const isAuthed = useAppSelector((state) => Boolean(state.auth.token));
  const isWishlisted = useAppSelector((state) =>
    state.wishlist.items.some((item) => item._id === product._id),
  );

  const [addingToCart, setAddingToCart] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  const off = discountPercent(product);
  const price = finalPrice(product);

  const requireAuth = () => {
    show("Please sign in to continue", "info");
    router.push(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
  };

  const handleAddToCart = async () => {
    if (!isAuthed) return requireAuth();
    setAddingToCart(true);
    try {
      await dispatch(addToCart({ productId: product._id })).unwrap();
      show("Added to cart");
    } catch (error) {
      show(typeof error === "string" ? error : "Could not add to cart", "error");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthed) return requireAuth();
    setTogglingWishlist(true);
    try {
      if (isWishlisted) {
        await dispatch(removeFromWishlist({ productId: product._id })).unwrap();
        show("Removed from wishlist", "info");
      } else {
        await dispatch(addToWishlist({ productId: product._id })).unwrap();
        show("Added to wishlist");
      }
    } catch (error) {
      show(typeof error === "string" ? error : "Wishlist update failed", "error");
    } finally {
      setTogglingWishlist(false);
    }
  };

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-surface">
        <Link href={`/products/${product._id}`} className="block h-full w-full">
          <Image
            src={product.imageCover}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>

        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500 px-2 py-1 text-xs font-semibold text-white">
            -{off}%
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          disabled={togglingWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition ${
            isWishlisted ? "bg-brand-600 text-white" : "bg-white/90 text-gray-600 hover:text-red-500"
          }`}
        >
          {togglingWishlist ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
              <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 000-7.8z" />
            </svg>
          )}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-medium text-brand-600">{product.category?.name}</span>
        <Link
          href={`/products/${product._id}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-foreground transition hover:text-brand-600"
        >
          {product.title}
        </Link>

        <div className="mt-2">
          <Rating value={product.ratingsAverage} count={product.ratingsQuantity} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="flex flex-col">
            {off > 0 && (
              <span className="text-xs text-muted line-through">{formatPrice(product.price)}</span>
            )}
            <span className="text-base font-bold text-foreground">{formatPrice(price)}</span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={addingToCart}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-70"
            aria-label="Add to cart"
          >
            {addingToCart ? (
              <Spinner className="h-4 w-4" />
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="20" r="1.4" />
                <circle cx="18" cy="20" r="1.4" />
                <path d="M2.5 3h2.2l2.3 12.1a1.6 1.6 0 001.6 1.3h9.3a1.6 1.6 0 001.6-1.3L21 7H6" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
