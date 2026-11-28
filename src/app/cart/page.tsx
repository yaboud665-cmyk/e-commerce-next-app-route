"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { EmptyState } from "@/components/ui/empty-state";
import { PageLoader, Spinner } from "@/components/ui/loader";
import { useToast } from "@/components/ui/toast";
import { formatPrice } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clearCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from "@/store/slices/cartSlice";

export default function Page() {
  return (
    <AuthGuard>
      <CartContent />
    </AuthGuard>
  );
}

function CartContent() {
  const dispatch = useAppDispatch();
  const { show } = useToast();
  const cart = useAppSelector((state) => state.cart);

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const isEmpty = cart.items.length === 0;

  const handleUpdate = async (productId: string, count: number) => {
    if (count < 1) return;
    setPendingId(productId);
    try {
      await dispatch(updateCartItem({ productId, count })).unwrap();
    } catch (error) {
      show(typeof error === "string" ? error : "Could not update the quantity", "error");
    } finally {
      setPendingId(null);
    }
  };

  const handleRemove = async (cartItemId: string) => {
    setPendingId(cartItemId);
    try {
      await dispatch(removeCartItem({ cartItemId })).unwrap();
      show("Item removed from your cart", "info");
    } catch (error) {
      show(typeof error === "string" ? error : "Could not remove the item", "error");
    } finally {
      setPendingId(null);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      await dispatch(clearCart()).unwrap();
      show("Cart cleared", "info");
    } catch (error) {
      show(typeof error === "string" ? error : "Could not clear the cart", "error");
    } finally {
      setClearing(false);
    }
  };

  if (cart.status === "loading" && isEmpty) {
    return <PageLoader label="Loading your cart…" />;
  }

  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="container-px flex flex-wrap items-end justify-between gap-3 py-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Shopping cart</h1>
            <p className="mt-1 text-sm text-muted">
              {cart.numOfCartItems} {cart.numOfCartItems === 1 ? "item" : "items"} in your cart
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-brand-600 transition hover:text-brand-700"
          >
            Continue shopping →
          </Link>
        </div>
      </div>

      <div className="container-px py-10">
        {isEmpty ? (
          <EmptyState
            title="Your cart is empty"
            description="Looks like you haven't added anything yet. Browse our products and start shopping."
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
          <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
            <ul className="space-y-4">
              {cart.items.map((item) => {
                const productId = item.product._id;
                const busy = pendingId === productId || pendingId === item._id;

                return (
                  <li
                    key={item._id}
                    className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <Link
                      href={`/products/${productId}`}
                      className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface"
                    >
                      <Image
                        src={item.product.imageCover}
                        alt={item.product.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${productId}`}
                        className="line-clamp-2 text-sm font-semibold text-foreground transition hover:text-brand-600"
                      >
                        {item.product.title}
                      </Link>
                      <p className="mt-1 text-xs text-muted">{item.product.category?.name}</p>
                      <p className="mt-2 text-sm font-medium text-foreground">
                        {formatPrice(item.price)}
                        <span className="text-muted"> / unit</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleUpdate(productId, item.count - 1)}
                        disabled={busy || item.count <= 1}
                        aria-label="Decrease quantity"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-lg font-semibold text-foreground transition hover:border-brand-400 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-9 text-center text-sm font-semibold text-foreground">
                        {item.count}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdate(productId, item.count + 1)}
                        disabled={busy}
                        aria-label="Increase quantity"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-lg font-semibold text-foreground transition hover:border-brand-400 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
                      <span className="text-base font-bold text-foreground">
                        {formatPrice(item.price * item.count)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemove(item._id)}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 transition hover:text-red-700 disabled:opacity-50"
                      >
                        {busy ? <Spinner className="h-3.5 w-3.5" /> : null}
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <aside className="h-fit rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold text-foreground">Order summary</h2>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-medium text-foreground">{formatPrice(cart.totalCartPrice)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Shipping</dt>
                  <dd className="font-medium text-brand-600">Free</dd>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-3 text-base">
                  <dt className="font-semibold text-foreground">Total</dt>
                  <dd className="font-bold text-foreground">{formatPrice(cart.totalCartPrice)}</dd>
                </div>
              </dl>

              <Link
                href="/checkout"
                className="mt-6 flex h-12 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Proceed to checkout
              </Link>

              <button
                type="button"
                onClick={handleClear}
                disabled={clearing}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold text-foreground transition hover:border-red-300 hover:text-red-600 disabled:opacity-60"
              >
                {clearing ? <Spinner className="h-4 w-4" /> : null}
                Clear cart
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
