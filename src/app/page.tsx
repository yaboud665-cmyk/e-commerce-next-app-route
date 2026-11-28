"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { brandsService } from "@/lib/services/brands";
import { categoriesService } from "@/lib/services/categories";
import { productsService } from "@/lib/services/products";
import { useAsyncData } from "@/lib/use-async-data";
import { ProductCard } from "@/components/ui/product-card";
import { GridSkeleton } from "@/components/ui/loader";
import { Section, SectionHeading } from "@/components/ui/section";
import { useToast } from "@/components/ui/toast";

const FEATURES = [
  { icon: "🚚", title: "Free Shipping", text: "On orders over 500 EGP" },
  { icon: "↩️", title: "Easy Returns", text: "14 days return policy" },
  { icon: "🔒", title: "Secure Payment", text: "Stripe & cash on delivery" },
  { icon: "🎧", title: "24/7 Support", text: "Always here to help" },
];

export default function HomePage() {
  const { show } = useToast();
  const [email, setEmail] = useState("");

  const categories = useAsyncData(() => categoriesService.list({ limit: 8 }), []);
  const featured = useAsyncData(() => productsService.list({ limit: 8 }), []);
  const bestSellers = useAsyncData(() => productsService.list({ limit: 8, sort: "-sold" }), []);
  const brands = useAsyncData(() => brandsService.list({ limit: 10 }), []);

  const heroImages = (featured.data?.data ?? []).slice(0, 3).map((product) => product.imageCover);

  return (
    <div>
      {/* ---------------------------------------------------------------- hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-500 text-white">
        <div className="container-px grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              Fresh deals every day
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Shop smarter with <span className="text-white/90">FreshCart</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm text-white/85 sm:text-base">
              Thousands of products across electronics, fashion, beauty and more. Fast delivery,
              secure checkout, and a shopping experience built for you.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-700 shadow-lg transition hover:bg-brand-50"
              >
                Shop now
              </Link>
              <Link
                href="/categories"
                className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Browse categories
              </Link>
            </div>

            <dl className="mt-9 grid max-w-md grid-cols-3 gap-4">
              {[
                { label: "Products", value: "5K+" },
                { label: "Brands", value: "80+" },
                { label: "Customers", value: "12K+" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs uppercase tracking-wide text-white/70">{stat.label}</dt>
                  <dd className="text-xl font-bold">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              {heroImages.length > 0
                ? heroImages.map((src, index) => (
                    <div
                      key={src + index}
                      className={`relative overflow-hidden rounded-3xl border border-white/20 bg-white/10 shadow-2xl ${
                        index === 0 ? "col-span-2 aspect-[16/9]" : "aspect-square"
                      }`}
                    >
                      <Image src={src} alt="Featured product" fill sizes="30vw" className="object-cover" />
                    </div>
                  ))
                : Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={index}
                      className={`animate-pulse rounded-3xl bg-white/10 ${
                        index === 0 ? "col-span-2 aspect-[16/9]" : "aspect-square"
                      }`}
                    />
                  ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ features */}
      <section className="border-b border-line bg-white">
        <div className="container-px grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xl">
                {feature.icon}
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">{feature.title}</p>
                <p className="text-xs text-muted">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- categories */}
      <Section>
        <SectionHeading
          title="Shop by category"
          subtitle="Find exactly what you need across our departments"
          href="/categories"
        />
        {categories.loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-40 animate-pulse rounded-2xl bg-gray-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(categories.data?.data ?? []).slice(0, 8).map((category) => (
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
                <p className="mt-3 text-sm font-semibold text-foreground group-hover:text-brand-600">
                  {category.name}
                </p>
              </Link>
            ))}
          </div>
        )}
      </Section>

      {/* ------------------------------------------------------------ featured */}
      <Section className="bg-surface">
        <SectionHeading
          title="Featured products"
          subtitle="Hand picked favourites from our store"
          href="/products"
        />
        {featured.loading ? (
          <GridSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {(featured.data?.data ?? []).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </Section>

      {/* -------------------------------------------------------- promo banner */}
      <Section>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl bg-gray-900 p-8 text-white">
            <h3 className="text-xl font-bold sm:text-2xl">Up to 40% off</h3>
            <p className="mt-2 max-w-xs text-sm text-white/75">
              Seasonal discounts across fashion and electronics. Limited time only.
            </p>
            <Link
              href="/products?sort=-price"
              className="mt-5 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 transition hover:bg-gray-100"
            >
              Grab the deals
            </Link>
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/30 blur-2xl" />
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-brand-600 p-8 text-white">
            <h3 className="text-xl font-bold sm:text-2xl">Build your wishlist</h3>
            <p className="mt-2 max-w-xs text-sm text-white/85">
              Save your favourite items and come back to them anytime.
            </p>
            <Link
              href="/wishlist"
              className="mt-5 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              Open wishlist
            </Link>
            <div className="pointer-events-none absolute -bottom-12 -right-6 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
          </div>
        </div>
      </Section>

      {/* -------------------------------------------------------- best sellers */}
      <Section className="bg-surface">
        <SectionHeading
          title="Best sellers"
          subtitle="The products our customers love the most"
          href="/products?sort=-sold"
        />
        {bestSellers.loading ? (
          <GridSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {(bestSellers.data?.data ?? []).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </Section>

      {/* -------------------------------------------------------------- brands */}
      <Section>
        <SectionHeading title="Top brands" subtitle="Trusted names you already know" href="/brands" />
        {brands.loading ? (
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-2xl bg-gray-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
            {(brands.data?.data ?? []).map((brand) => (
              <Link
                key={brand._id}
                href={`/brands/${brand._id}`}
                className="flex h-24 items-center justify-center rounded-2xl border border-line bg-white p-4 transition hover:border-brand-300 hover:shadow-md"
              >
                <div className="relative h-12 w-full">
                  {brand.image && (
                    <Image
                      src={brand.image}
                      alt={brand.name}
                      fill
                      sizes="20vw"
                      className="object-contain grayscale transition hover:grayscale-0"
                    />
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </Section>

      {/* ---------------------------------------------------------- newsletter */}
      <Section className="pb-16">
        <div className="flex flex-col items-center gap-5 rounded-3xl border border-line bg-white px-6 py-12 text-center">
          <h2 className="text-2xl font-bold text-foreground">Never miss a deal</h2>
          <p className="max-w-md text-sm text-muted">
            Subscribe to the FreshCart newsletter and be the first to know about new arrivals and
            exclusive offers.
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!email.trim()) return;
              show("Thanks for subscribing!");
              setEmail("");
            }}
            className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-12 flex-1 rounded-full border border-line bg-surface px-5 text-sm outline-none focus:border-brand-500 focus:bg-white"
            />
            <button
              type="submit"
              className="h-12 rounded-full bg-brand-600 px-7 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Subscribe
            </button>
          </form>
        </div>
      </Section>
    </div>
  );
}
