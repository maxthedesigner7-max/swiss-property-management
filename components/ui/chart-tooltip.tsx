// The tooltip every chart uses: values lead, labels follow, each row keyed by a short stroke of its
// series colour (dataviz interaction rules).
export function ChartTooltip({
  title,
  rows,
  footer,
}: {
  title: string;
  rows: { color: string; label: string; value: string }[];
  footer?: string;
}) {
  return (
    <div className="min-w-[180px] rounded-xl border border-zinc-200/80 bg-white/95 px-3 py-2.5 text-sm shadow-xl backdrop-blur dark:border-white/10 dark:bg-zinc-900/95">
      <p className="mb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">{title}</p>
      {rows.map((row) => (
        <p key={row.label} className="flex items-center gap-2 py-0.5">
          <span className="h-0.5 w-3 rounded-full" style={{ background: row.color }} />
          <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">{row.value}</span>
          <span className="text-zinc-500 dark:text-zinc-400">{row.label}</span>
        </p>
      ))}
      {footer && <p className="mt-1.5 border-t border-zinc-100 pt-1.5 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">{footer}</p>}
    </div>
  );
}
