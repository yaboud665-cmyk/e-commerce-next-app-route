export function Rating({
  value = 0,
  count,
  className = "",
}: {
  value?: number;
  count?: number;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <span className="relative inline-block select-none whitespace-nowrap leading-none">
        <span className="text-gray-300">★★★★★</span>
        <span
          className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-amber-400"
          style={{ width: `${pct}%` }}
        >
          ★★★★★
        </span>
      </span>
      {count !== undefined && (
        <span className="text-xs text-muted">
          {value ? value.toFixed(1) : "0.0"} ({count})
        </span>
      )}
    </div>
  );
}
