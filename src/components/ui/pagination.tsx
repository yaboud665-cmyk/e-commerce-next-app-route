"use client";

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages: (number | "…")[] = [];
  const push = (value: number | "…") => pages.push(value);

  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);

  if (start > 1) {
    push(1);
    if (start > 2) push("…");
  }
  for (let i = start; i <= end; i += 1) push(i);
  if (end < totalPages) {
    if (end < totalPages - 1) push("…");
    push(totalPages);
  }

  const base =
    "flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition";

  return (
    <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={`${base} border-line bg-white text-foreground hover:border-brand-500 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40`}
      >
        Prev
      </button>

      {pages.map((item, index) =>
        item === "…" ? (
          <span key={`gap-${index}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? "page" : undefined}
            className={
              item === page
                ? `${base} border-brand-600 bg-brand-600 text-white`
                : `${base} border-line bg-white text-foreground hover:border-brand-500 hover:text-brand-600`
            }
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className={`${base} border-line bg-white text-foreground hover:border-brand-500 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40`}
      >
        Next
      </button>
    </nav>
  );
}
