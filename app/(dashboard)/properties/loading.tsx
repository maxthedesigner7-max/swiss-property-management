// Reconstructed from the production build (module 616895).
function CC({ className }) {
  return (
    <div className={`animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800 ${className ?? ""}`} />
  );
}
export default function PropertiesLoading() {
  return (
    <div className="flex-1 p-6 space-y-5 max-w-7xl">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <CC className="h-7 w-32" />
          <CC className="h-4 w-52" />
        </div>
        <CC className="h-9 w-36 rounded-lg" />
      </div>
      <div className="flex gap-3">
        <CC className="h-9 w-64 rounded-lg" />
        <CC className="h-9 w-24 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {[...Array(6)].map((a, d) => (
          <div
            key={d}
            className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden"
          >
            <CC className="h-40 w-full rounded-none" />
            <div className="p-4 space-y-3">
              <CC className="h-5 w-3/4" />
              <CC className="h-3.5 w-full" />
              <div className="flex gap-3 pt-1">
                <CC className="h-3 w-20" />
                <CC className="h-3 w-20" />
                <CC className="h-3 w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
