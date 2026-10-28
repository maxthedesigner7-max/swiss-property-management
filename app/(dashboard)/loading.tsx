// Reconstructed from the production build (module 688770).
function CC({ className }) {
  return (
    <div className={`animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800 ${className ?? ""}`} />
  );
}
export default function RootLoading() {
  return (
    <div className="flex-1 p-6 space-y-6 max-w-7xl">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[undefined, undefined, undefined, undefined].map((a, d) => (
          <div
            key={d}
            className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3"
          >
            <CC className="h-3 w-24" />
            <CC className="h-8 w-32" />
            <CC className="h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
          <CC className="h-4 w-40" />
          <div className="space-y-2">
            {[undefined, undefined, undefined, undefined, undefined].map((a, d) => (
              <div key={d} className="flex items-center gap-3">
                <CC className="h-9 w-9 rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <CC className="h-3 w-48" />
                  <CC className="h-2.5 w-32" />
                </div>
                <CC className="h-6 w-20 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
          <CC className="h-4 w-32" />
          <div className="space-y-3">
            {[undefined, undefined, undefined, undefined].map((a, d) => (
              <div key={d} className="space-y-1.5">
                <CC className="h-3 w-full" />
                <CC className="h-2 w-4/5" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
