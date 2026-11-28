import Link from "next/link";

/** Static value: `new Date()` is not allowed while prerendering with cacheComponents. */
const COPYRIGHT_YEAR = 2026;

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All Products" },
      { href: "/categories", label: "Categories" },
      { href: "/brands", label: "Brands" },
      { href: "/wishlist", label: "Wishlist" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Sign in" },
      { href: "/register", label: "Register" },
      { href: "/orders", label: "My Orders" },
      { href: "/change-password", label: "Change Password" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/forgot-password", label: "Forgot Password" },
      { href: "/cart", label: "Shopping Cart" },
      { href: "/checkout", label: "Checkout" },
      { href: "/", label: "Home" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="container-px grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 text-xl font-extrabold text-brand-600">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              F
            </span>
            Fresh<span className="text-foreground">Cart</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-muted">
            A modern e-commerce experience built with Next.js, Redux Toolkit and Tailwind CSS on the
            Route Academy API.
          </p>
          <div className="mt-5 flex gap-3">
            {["facebook", "twitter", "instagram"].map((network) => (
              <span
                key={network}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-xs font-semibold uppercase text-muted"
                aria-hidden
              >
                {network.charAt(0)}
              </span>
            ))}
          </div>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground">
              {column.title}
            </h3>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="text-sm text-muted transition hover:text-brand-600">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="container-px flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted sm:flex-row">
          <p>© {COPYRIGHT_YEAR} FreshCart. All rights reserved.</p>
          <p>Built for the Route Academy e-commerce project.</p>
        </div>
      </div>
    </footer>
  );
}
