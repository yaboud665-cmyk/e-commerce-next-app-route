"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { EmptyState } from "@/components/ui/empty-state";
import { PageLoader, Spinner } from "@/components/ui/loader";
import { useToast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { ordersService } from "@/lib/services/orders";
import type { ShippingAddress } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCart } from "@/store/slices/cartSlice";

type PaymentMethod = "cash" | "card";

const EMPTY_ADDRESS: ShippingAddress = {
  details: "",
  phone: "",
  city: "",
  postalCode: "",
};

export default function Page() {
  return (
    <AuthGuard>
      <CheckoutContent />
    </AuthGuard>
  );
}

function CheckoutContent() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { show } = useToast();
  const cart = useAppSelector((state) => state.cart);

  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingAddress, string>>>({});
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    if (cart.status === "succeeded" && cart.items.length === 0) {
      router.replace("/cart");
    }
  }, [cart.status, cart.items.length, router]);

  const setField = (field: keyof ShippingAddress, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<keyof ShippingAddress, string>> = {};
    if (!address.details.trim()) next.details = "Please enter your street address";
    if (!address.city.trim()) next.city = "Please enter your city";
    if (!address.postalCode.trim()) next.postalCode = "Please enter your postal code";

    const digits = address.phone.replace(/\D/g, "");
    if (!address.phone.trim()) next.phone = "Please enter your phone number";
    else if (digits.length < 8) next.phone = "Phone number must be at least 8 digits";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    if (!cart.cartId) {
      show("Your cart is empty or not ready for checkout", "error");
      return;
    }

    setSubmitting(true);
    try {
      const shippingAddress: ShippingAddress = {
        details: address.details.trim(),
        phone: address.phone.trim(),
        city: address.city.trim(),
        postalCode: address.postalCode.trim(),
      };

      if (payment === "cash") {
        await ordersService.createCashOrder(cart.cartId, shippingAddress);
        show("Order placed successfully");
        dispatch(fetchCart());
        router.push("/orders");
      } else {
        const res = await ordersService.createCheckoutSession(
          cart.cartId,
          shippingAddress,
          `${window.location.origin}/orders`,
        );
        window.location.href = res.session.url;
      }
    } catch (error) {
      show(getErrorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.status === "loading" && cart.items.length === 0) {
    return <PageLoader label="Preparing checkout…" />;
  }

  if (cart.items.length === 0) {
    return (
      <div className="container-px py-16">
        <EmptyState
          title="Your cart is empty"
          description="Add some products before checking out."
          action={
            <Link
              href="/products"
              className="inline-block rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Browse products
            </Link>
          }
        />
      </div>
    );
  }

  const inputClass = (field: keyof ShippingAddress) =>
    `h-11 w-full rounded-xl border bg-white px-4 text-sm outline-none transition focus:border-brand-500 ${
      errors[field] ? "border-red-400" : "border-line"
    }`;

  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="container-px py-8">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Checkout</h1>
          <p className="mt-1 text-sm text-muted">
            Complete your shipping details and choose a payment method.
          </p>
        </div>
      </div>

      <div className="container-px py-10">
        <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-6">
            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-lg font-bold text-foreground">Shipping address</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="details" className="mb-1.5 block text-sm font-medium text-foreground">
                    Street address
                  </label>
                  <input
                    id="details"
                    type="text"
                    value={address.details}
                    onChange={(event) => setField("details", event.target.value)}
                    placeholder="Building, street, area"
                    className={inputClass("details")}
                  />
                  {errors.details && <p className="mt-1 text-xs text-red-600">{errors.details}</p>}
                </div>

                <div>
                  <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-foreground">
                    City
                  </label>
                  <input
                    id="city"
                    type="text"
                    value={address.city}
                    onChange={(event) => setField("city", event.target.value)}
                    placeholder="Cairo"
                    className={inputClass("city")}
                  />
                  {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="postalCode" className="mb-1.5 block text-sm font-medium text-foreground">
                    Postal code
                  </label>
                  <input
                    id="postalCode"
                    type="text"
                    value={address.postalCode}
                    onChange={(event) => setField("postalCode", event.target.value)}
                    placeholder="11511"
                    className={inputClass("postalCode")}
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-xs text-red-600">{errors.postalCode}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-foreground">
                    Phone number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={address.phone}
                    onChange={(event) => setField("phone", event.target.value)}
                    placeholder="01012345678"
                    className={inputClass("phone")}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-lg font-bold text-foreground">Payment method</h2>
              <div className="mt-5 space-y-3">
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    payment === "cash" ? "border-brand-500 bg-brand-50" : "border-line hover:border-brand-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cash"
                    checked={payment === "cash"}
                    onChange={() => setPayment("cash")}
                    className="h-4 w-4 accent-brand-600"
                  />
                  <span className="flex-1">
                    <span className="block text-sm font-semibold text-foreground">
                      Cash on delivery
                    </span>
                    <span className="block text-xs text-muted">Pay when your order arrives.</span>
                  </span>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    payment === "card" ? "border-brand-500 bg-brand-50" : "border-line hover:border-brand-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={payment === "card"}
                    onChange={() => setPayment("card")}
                    className="h-4 w-4 accent-brand-600"
                  />
                  <span className="flex-1">
                    <span className="block text-sm font-semibold text-foreground">
                      Pay online with card
                    </span>
                    <span className="block text-xs text-muted">
                      Secure payment via our payment provider.
                    </span>
                  </span>
                </label>
              </div>
            </section>
          </div>

          <aside className="h-fit rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-foreground">Order summary</h2>

            <ul className="mt-5 space-y-3">
              {cart.items.map((item) => (
                <li key={item._id} className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
                    <Image
                      src={item.product.imageCover}
                      alt={item.product.title}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-foreground">
                      {item.product.title}
                    </p>
                    <p className="text-xs text-muted">
                      {item.count} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {formatPrice(item.price * item.count)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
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

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting ? <Spinner className="h-4 w-4" /> : null}
              {payment === "cash" ? "Place order" : "Proceed to payment"}
            </button>

            <Link
              href="/cart"
              className="mt-3 block text-center text-sm font-medium text-muted transition hover:text-brand-600"
            >
              Back to cart
            </Link>
          </aside>
        </form>
      </div>
    </div>
  );
}
