"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { resetCart } from "@/store/slices/cartSlice";
import { resetWishlist } from "@/store/slices/wishlistSlice";
import { useToast } from "@/components/ui/toast";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
  { href: "/orders", label: "Orders" },
];

export function Navbar() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { show } = useToast();

  const user = useAppSelector((state) => state.auth.user);
  const isAuthed = useAppSelector((state) => Boolean(state.auth.token));
  const cartCount = useAppSelector((state) => state.cart.numOfCartItems);
  const wishlistCount = useAppSelector((state) => state.wishlist.count);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [activePath, setActivePath] = useState(pathname);
  const accountRef = useRef<HTMLDivElement | null>(null);

  if (pathname !== activePath) {
    setActivePath(pathname);
    setMobileOpen(false);
    setAccountOpen(false);
  }

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = term.trim();
    router.push(query ? `/products?keyword=${encodeURIComponent(query)}` : "/products");
    setTerm("");
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(resetCart());
    dispatch(resetWishlist());
    show("Signed out successfully", "info");
    router.push("/");
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="bg-brand-600 text-white">
        <div className="container-px flex h-9 items-center justify-center text-xs font-medium sm:justify-between">
          <span className="hidden sm:inline">Free shipping on orders over 500 EGP</span>
          <span>FreshCart — your everyday online store</span>
          <span className="hidden sm:inline">Support: 01012345678</span>
        </div>
      </div>

      <div className="container-px flex h-16 items-center gap-4">
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-foreground lg:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold text-brand-600">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            F
          </span>
          Fresh<span className="text-foreground">Cart</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(link.href)
                  ? "text-brand-600"
                  : "text-foreground hover:bg-surface hover:text-brand-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="relative ml-auto hidden max-w-md flex-1 md:block">
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search for products, brands…"
            className="h-11 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white"
          />
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.2-3.2" />
          </svg>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link
            href="/wishlist"
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-foreground transition hover:bg-surface hover:text-brand-600"
            aria-label="Wishlist"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 000-7.8z" />
            </svg>
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-foreground transition hover:bg-surface hover:text-brand-600"
            aria-label="Cart"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="20" r="1.4" />
              <circle cx="18" cy="20" r="1.4" />
              <path d="M2.5 3h2.2l2.3 12.1a1.6 1.6 0 001.6 1.3h9.3a1.6 1.6 0 001.6-1.3L21 7H6" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              className="flex h-11 items-center gap-2 rounded-full px-2 text-foreground transition hover:bg-surface"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </span>
              <span className="hidden max-w-24 truncate text-sm font-medium lg:inline">
                {user?.name ?? "Account"}
              </span>
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {accountOpen && (
              <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-white py-2 shadow-xl">
                {isAuthed ? (
                  <>
                    <div className="border-b border-line px-4 py-2">
                      <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
                      <p className="truncate text-xs text-muted">{user?.email}</p>
                    </div>
                    <Link href="/profile" className="block px-4 py-2 text-sm hover:bg-surface">
                      My Profile
                    </Link>
                    <Link href="/orders" className="block px-4 py-2 text-sm hover:bg-surface">
                      My Orders
                    </Link>
                    <Link href="/wishlist" className="block px-4 py-2 text-sm hover:bg-surface">
                      Wishlist
                    </Link>
                    <Link href="/change-password" className="block px-4 py-2 text-sm hover:bg-surface">
                      Change Password
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 block w-full border-t border-line px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="block px-4 py-2 text-sm font-medium hover:bg-surface">
                      Sign in
                    </Link>
                    <Link href="/register" className="block px-4 py-2 text-sm hover:bg-surface">
                      Create account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-white lg:hidden">
          <div className="container-px py-3">
            <form onSubmit={submitSearch} className="relative mb-3 md:hidden">
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Search products…"
                className="h-11 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-sm outline-none focus:border-brand-500 focus:bg-white"
              />
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.2-3.2" />
              </svg>
            </form>
            <nav className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-3 text-sm font-medium ${
                    isActive(link.href) ? "bg-brand-50 text-brand-700" : "text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {!isAuthed && (
                <div className="mt-2 flex gap-2">
                  <Link
                    href="/login"
                    className="flex-1 rounded-lg bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="flex-1 rounded-lg border border-line px-4 py-2.5 text-center text-sm font-semibold"
                  >
                    Register
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
