"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageLoader, Spinner } from "@/components/ui/loader";
import { ProductCard } from "@/components/ui/product-card";
import { Rating } from "@/components/ui/rating";
import { useToast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api";
import {
  cleanText,
  discountPercent,
  finalPrice,
  formatDate,
  formatNumber,
  formatPrice,
} from "@/lib/format";
import { productsService } from "@/lib/services/products";
import { reviewsService } from "@/lib/services/reviews";
import type { Review } from "@/lib/types";
import { useAsyncData } from "@/lib/use-async-data";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart, updateCartItem } from "@/store/slices/cartSlice";
import { addToWishlist, removeFromWishlist } from "@/store/slices/wishlistSlice";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { show } = useToast();
  const dispatch = useAppDispatch();

  const isAuthed = useAppSelector((state) => Boolean(state.auth.token));
  const isWishlisted = useAppSelector((state) =>
    state.wishlist.items.some((item) => item._id === id),
  );

  const [reloadKey, setReloadKey] = useState(0);
  const [activeImage, setActiveImage] = useState(0);
  const [count, setCount] = useState(1);
  const [tab, setTab] = useState<"description" | "reviews">("description");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [adding, setAdding] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeId, setActiveId] = useState(id);

  if (id !== activeId) {
    setActiveId(id);
    setActiveImage(0);
    setCount(1);
  }

  const { data, loading, error } = useAsyncData(
    () => productsService.getById(id),
    [id, reloadKey],
  );
  const product = data?.data;

  const hasEmbeddedReviews = Boolean(product?.reviews && product.reviews.length > 0);
  const shouldFetchReviews = Boolean(product) && !hasEmbeddedReviews;

  const reviewsRequest = useAsyncData(
    () =>
      shouldFetchReviews
        ? reviewsService.listByProduct(id, { limit: 10 })
        : Promise.resolve(null),
    [id, shouldFetchReviews, reloadKey],
  );

  const relatedRequest = useAsyncData(
    () =>
      product
        ? productsService.list({ category: product.category._id, limit: 5 })
        : Promise.resolve(null),
    [product?.category._id, reloadKey],
  );

  const gallery = useMemo(() => {
    const images = (product?.images ?? []).filter(Boolean);
    if (images.length > 0) return images;
    return product?.imageCover ? [product.imageCover] : [];
  }, [product]);

  const reviews: Review[] = hasEmbeddedReviews
    ? product?.reviews ?? []
    : reviewsRequest.data?.data ?? [];
  const reviewsLoading = shouldFetchReviews && reviewsRequest.loading;

  const relatedProducts = (relatedRequest.data?.data ?? [])
    .filter((item) => item._id !== id)
    .slice(0, 4);

  const requireAuth = () => {
    show("Please sign in to continue", "info");
    router.push(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
  };

  const handleAddToCart = async () => {
    if (!isAuthed) return requireAuth();
    setAdding(true);
    try {
      await dispatch(addToCart({ productId: id })).unwrap();
      if (count > 1) {
        await dispatch(updateCartItem({ productId: id, count })).unwrap();
      }
      show("Added to cart");
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthed) return requireAuth();
    setToggling(true);
    try {
      if (isWishlisted) {
        await dispatch(removeFromWishlist({ productId: id })).unwrap();
        show("Removed from wishlist", "info");
      } else {
        await dispatch(addToWishlist({ productId: id })).unwrap();
        show("Added to wishlist");
      }
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setToggling(false);
    }
  };

  const handleSubmitReview = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isAuthed) return requireAuth();
    if (!reviewText.trim()) {
      show("Please write your review", "error");
      return;
    }
    setSubmittingReview(true);
    try {
      await reviewsService.create(id, { review: reviewText.trim(), rating });
      show("Thanks for your review!");
      setReviewText("");
      setRating(5);
      setReloadKey((key) => key + 1);
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <PageLoader label="Loading product…" />;
  }

  if (error || !product) {
    return (
      <div className="container-px py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-8 text-center">
          <p className="text-sm text-red-600">{error ?? "Product not found."}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Try again
            </button>
            <Link
              href="/products"
              className="rounded-full border border-line px-5 py-2 text-sm font-medium text-foreground transition hover:border-brand-500 hover:text-brand-600"
            >
              Back to products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const off = discountPercent(product);
  const price = finalPrice(product);
  const mainImage = gallery[activeImage] ?? product.imageCover;
  const maxQty = Math.max(1, product.quantity);
  const inStock = product.quantity > 0;

  const tabClass = (isActive: boolean) =>
    isActive
      ? "border-b-2 border-brand-600 px-4 py-2.5 text-sm font-semibold text-brand-600"
      : "px-4 py-2.5 text-sm font-medium text-muted transition hover:text-foreground";

  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="container-px py-4">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span>/</span>
            <Link href="/products" className="hover:text-brand-600">
              Products
            </Link>
            <span>/</span>
            <Link href={`/categories/${product.category._id}`} className="hover:text-brand-600">
              {product.category.name}
            </Link>
            <span>/</span>
            <span className="truncate text-foreground">{product.title}</span>
          </nav>
        </div>
      </div>

      <div className="container-px py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-white">
              <Image
                src={mainImage}
                alt={product.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain"
              />
              {off > 0 && (
                <span className="absolute left-4 top-4 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
                  -{off}%
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {gallery.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1}`}
                    className={`relative h-16 w-16 overflow-hidden rounded-xl border-2 transition ${
                      index === activeImage
                        ? "border-brand-600"
                        : "border-line hover:border-brand-300"
                    }`}
                  >
                    <Image
                      src={src}
                      alt={`${product.title} thumbnail ${index + 1}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href={`/categories/${product.category._id}`}
                className="rounded-full bg-brand-50 px-3 py-1 font-medium text-brand-700 transition hover:bg-brand-100"
              >
                {product.category.name}
              </Link>
              <Link
                href={`/brands/${product.brand._id}`}
                className="rounded-full bg-surface px-3 py-1 font-medium text-foreground transition hover:text-brand-600"
              >
                {product.brand.name}
              </Link>
            </div>

            <h1 className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">{product.title}</h1>

            <div className="mt-3">
              <Rating value={product.ratingsAverage} count={product.ratingsQuantity} />
            </div>

            <div className="mt-5 flex flex-wrap items-end gap-3">
              <span className="text-3xl font-extrabold text-foreground">{formatPrice(price)}</span>
              {off > 0 && (
                <>
                  <span className="text-lg text-muted line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="rounded-full bg-red-500 px-2 py-1 text-xs font-semibold text-white">
                    -{off}%
                  </span>
                </>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
              <span className={inStock ? "font-medium text-brand-600" : "font-medium text-red-600"}>
                {inStock ? "In stock" : "Out of stock"}
              </span>
              {typeof product.sold === "number" && (
                <span className="text-muted">{formatNumber(product.sold)} sold</span>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-line bg-white">
                <button
                  type="button"
                  onClick={() => setCount((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-lg text-foreground transition hover:bg-surface"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-semibold">{count}</span>
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => setCount((value) => Math.min(maxQty, value + 1))}
                  aria-label="Increase quantity"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-lg text-foreground transition hover:bg-surface disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={adding || !inStock}
                className="flex h-11 min-w-40 flex-1 items-center justify-center gap-2 rounded-full bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60 sm:flex-none"
              >
                {adding ? <Spinner className="h-4 w-4" /> : "Add to cart"}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                disabled={toggling}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className={`flex h-11 w-11 items-center justify-center rounded-full border transition ${
                  isWishlisted
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-line bg-white text-gray-600 hover:text-red-500"
                }`}
              >
                {toggling ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill={isWishlisted ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 000-7.8z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <div className="flex gap-1 border-b border-line">
            <button type="button" onClick={() => setTab("description")} className={tabClass(tab === "description")}>
              Description
            </button>
            <button type="button" onClick={() => setTab("reviews")} className={tabClass(tab === "reviews")}>
              Reviews ({reviews.length})
            </button>
          </div>

          <div className="py-6">
            {tab === "description" ? (
              <p className="max-w-3xl text-sm leading-relaxed text-foreground">
                {cleanText(product.description) || "No description available."}
              </p>
            ) : (
              <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
                <div>
                  {reviewsLoading ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="h-24 animate-pulse rounded-2xl bg-gray-100" />
                      ))}
                    </div>
                  ) : reviews.length === 0 ? (
                    <EmptyState
                      title="No reviews yet"
                      description="Be the first to share your thoughts on this product."
                      icon="⭐"
                    />
                  ) : (
                    <ul className="space-y-4">
                      {reviews.map((item) => (
                        <li key={item._id} className="rounded-2xl border border-line bg-white p-4">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                                {item.user?.name ? item.user.name.charAt(0).toUpperCase() : "U"}
                              </span>
                              <span className="text-sm font-semibold text-foreground">
                                {item.user?.name ?? "Anonymous"}
                              </span>
                            </div>
                            <span className="text-xs text-muted">{formatDate(item.createdAt)}</span>
                          </div>
                          <div className="mt-2">
                            <Rating value={item.rating} />
                          </div>
                          <p className="mt-2 text-sm text-foreground">{item.review}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <form
                  onSubmit={handleSubmitReview}
                  className="h-fit rounded-2xl border border-line bg-surface p-5"
                >
                  <h3 className="text-sm font-semibold text-foreground">Write a review</h3>
                  <label htmlFor="review-rating" className="mt-3 block text-xs font-medium text-muted">
                    Rating
                  </label>
                  <select
                    id="review-rating"
                    value={rating}
                    onChange={(event) => setRating(Number(event.target.value))}
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none transition focus:border-brand-500"
                  >
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>
                        {"★".repeat(value)} ({value})
                      </option>
                    ))}
                  </select>
                  <label htmlFor="review-text" className="mt-3 block text-xs font-medium text-muted">
                    Your review
                  </label>
                  <textarea
                    id="review-text"
                    value={reviewText}
                    onChange={(event) => setReviewText(event.target.value)}
                    rows={4}
                    placeholder="Share your experience…"
                    className="mt-1 w-full rounded-lg border border-line bg-white p-3 text-sm outline-none transition focus:border-brand-500"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
                  >
                    {submittingReview ? <Spinner className="h-4 w-4" /> : "Submit review"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-6 text-xl font-bold text-foreground sm:text-2xl">Related products</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
