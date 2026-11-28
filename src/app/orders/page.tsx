"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { EmptyState } from "@/components/ui/empty-state";
import { PageLoader } from "@/components/ui/loader";
import { getErrorMessage } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { ordersService } from "@/lib/services/orders";
import type { Order, Product } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";

export default function Page() {
  return (
    <AuthGuard>
      <OrdersContent />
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

function OrdersContent() {
  const userId = useAppSelector((state) => state.auth.userId);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!userId) return;
    return ordersService
      .listByUser(userId)
      .then((data) => {
        setOrders(data);
        setError(null);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="container-px py-8">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">My orders</h1>
          <p className="mt-1 text-sm text-muted">Track and review your recent purchases.</p>
        </div>
      </div>

      <div className="container-px py-10">
        {loading ? (
          <PageLoader label="Loading your orders…" />
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={load}
              className="mt-4 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="When you place an order it will show up here."
            icon="📦"
            action={
              <Link
                href="/products"
                className="inline-block rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Start shopping
              </Link>
            }
          />
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const thumbnails = order.cartItems
                .map((item) => (typeof item.product === "string" ? null : item.product))
                .filter((product): product is Product => product !== null)
                .slice(0, 4);

              return (
                <article
                  key={order._id}
                  className="rounded-2xl border border-line bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Order #{order.id ?? order._id}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">{formatDate(order.createdAt)}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        label={order.paymentMethodType === "cash" ? "Cash" : "Card"}
                        tone="blue"
                      />
                      <Badge
                        label={order.isPaid ? "Paid" : "Not paid"}
                        tone={order.isPaid ? "brand" : "gray"}
                      />
                      <Badge
                        label={order.isDelivered ? "Delivered" : "Pending"}
                        tone={order.isDelivered ? "brand" : "amber"}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      {thumbnails.length > 0 ? (
                        thumbnails.map((product) => (
                          <div
                            key={product._id}
                            className="relative h-12 w-12 overflow-hidden rounded-lg bg-surface"
                          >
                            <Image
                              src={product.imageCover}
                              alt={product.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                        ))
                      ) : (
                        <span className="text-xs text-muted">
                          {order.cartItems.length} item
                          {order.cartItems.length === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-base font-bold text-foreground">
                        {formatPrice(order.totalOrderPrice)}
                      </span>
                      <Link
                        href={`/orders/${order._id}`}
                        className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-foreground transition hover:border-brand-400 hover:text-brand-600"
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
