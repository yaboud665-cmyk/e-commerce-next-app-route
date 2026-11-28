"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { PageLoader } from "@/components/ui/loader";
import { getErrorMessage } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { ordersService } from "@/lib/services/orders";
import type { Order } from "@/lib/types";

export default function Page() {
  return (
    <AuthGuard>
      <OrderDetailsContent />
    </AuthGuard>
  );
}

function Badge({
  label,
  tone,
}: {
  label: string;
  tone: "brand" | "gray" | "amber" | "blue";
}) {
  const tones: Record<string, string> = {
    brand: "bg-brand-50 text-brand-700",
    gray: "bg-gray-100 text-gray-600",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {label}
    </span>
  );
}

function OrderDetailsContent() {
  const { id } = useParams<{ id: string }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!id) return;
    return ordersService
      .getById(id)
      .then((res) => {
        setOrder(res.data);
        setError(null);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <PageLoader label="Loading order…" />;
  }

  if (error || !order) {
    return (
      <div className="container-px py-16">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error ?? "Order not found"}</p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={load}
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Try again
            </button>
            <Link
              href="/orders"
              className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand-400 hover:text-brand-600"
            >
              Back to orders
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
          <Link
            href="/orders"
            className="text-sm font-semibold text-brand-600 transition hover:text-brand-700"
          >
            ← Back to orders
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">
            Order #{order.id ?? order._id}
          </h1>
          <p className="mt-1 text-sm text-muted">Placed on {formatDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="container-px py-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-6">
            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-lg font-bold text-foreground">Items</h2>

              <div className="mt-4 divide-y divide-line">
                {order.cartItems.map((item) => {
                  const product = typeof item.product === "string" ? null : item.product;
                  return (
                    <div key={item._id} className="flex items-center gap-4 py-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface">
                        {product ? (
                          <Image
                            src={product.imageCover}
                            alt={product.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xl text-muted">
                            📦
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        {product ? (
                          <Link
                            href={`/products/${product._id}`}
                            className="line-clamp-2 text-sm font-semibold text-foreground transition hover:text-brand-600"
                          >
                            {product.title}
                          </Link>
                        ) : (
                          <p className="text-sm font-semibold text-muted">Product unavailable</p>
                        )}
                        <p className="mt-1 text-xs text-muted">
                          {formatPrice(item.price)} × {item.count}
                        </p>
                      </div>

                      <span className="text-sm font-bold text-foreground">
                        {formatPrice(item.price * item.count)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-lg font-bold text-foreground">Shipping address</h2>
              <address className="mt-4 space-y-1 text-sm not-italic text-muted">
                <p className="font-medium text-foreground">{order.shippingAddress.details}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                </p>
                <p>Phone: {order.shippingAddress.phone}</p>
              </address>
            </section>
          </div>

          <aside className="h-fit space-y-6 lg:sticky lg:top-24">
            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-lg font-bold text-foreground">Summary</h2>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-medium text-foreground">
                    {formatPrice(order.totalOrderPrice - order.taxPrice - order.shippingPrice)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Tax</dt>
                  <dd className="font-medium text-foreground">{formatPrice(order.taxPrice)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Shipping</dt>
                  <dd className="font-medium text-foreground">
                    {order.shippingPrice > 0 ? formatPrice(order.shippingPrice) : "Free"}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-3 text-base">
                  <dt className="font-semibold text-foreground">Total</dt>
                  <dd className="font-bold text-foreground">
                    {formatPrice(order.totalOrderPrice)}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-lg font-bold text-foreground">Status</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge label={order.paymentMethodType === "cash" ? "Cash" : "Card"} tone="blue" />
                <Badge label={order.isPaid ? "Paid" : "Not paid"} tone={order.isPaid ? "brand" : "gray"} />
                <Badge
                  label={order.isDelivered ? "Delivered" : "Pending"}
                  tone={order.isDelivered ? "brand" : "amber"}
                />
              </div>
              {order.paidAt && (
                <p className="mt-3 text-xs text-muted">Paid on {formatDate(order.paidAt)}</p>
              )}
              {order.deliveredAt && (
                <p className="mt-1 text-xs text-muted">Delivered on {formatDate(order.deliveredAt)}</p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
