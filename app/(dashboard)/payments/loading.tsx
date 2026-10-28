// Reconstructed from the production build (module 267160).
function CC({ className }) {
  return (
    <div className={`animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800 ${className ?? ""}`} />
  );
}
export default function PaymentsLoading() {
  return (
    <div className="flex-1 p-6 space-y-5 max-w-7xl">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <CC className="h-7 w-36" />
          <CC className="h-4 w-64" />
        </div>
        <div className="flex gap-2">
          <CC className="h-9 w-28 rounded-lg" />
          <CC className="h-9 w-28 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[undefined, undefined, undefined, undefined].map((a, d) => (
          <div
            key={d}
            className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2"
          >
            <CC className="h-3 w-20" />
            <CC className="h-6 w-28" />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <CC className="h-9 w-64 rounded-lg" />
        {[undefined, undefined, undefined, undefined].map((a, d) => (
          <CC key={d} className="h-9 w-24 rounded-lg" />
        ))}
      </div>
      <div className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <div className="flex items-center gap-4 px-5 py-3 border-b border-zinc-100 dark:border-zinc-800">
          {[36, 28, 20, 24, 20, 16].map((a, d) => (
            <CC key={d} className={`h-3 w-${a}`} />
          ))}
        </div>
        {[...Array(8)].map((a, d) => (
          <div
            key={d}
            className="flex items-center gap-4 px-5 py-3.5 border-b border-zinc-50 dark:border-zinc-800/60 last:border-b-0"
          >
            <div className="flex-1 space-y-1.5">
              <CC className="h-3.5 w-40" />
              <CC className="h-2.5 w-28" />
            </div>
            <CC className="h-3 w-20 flex-shrink-0" />
            <CC className="h-3 w-24 flex-shrink-0" />
            <CC className="h-6 w-16 rounded-full flex-shrink-0" />
            <CC className="h-7 w-7 rounded-md flex-shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
