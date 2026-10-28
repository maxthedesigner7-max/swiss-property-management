// Reconstructed from the production build (module 257645).
function CC({ className }) {
  return (
    <div className={`animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800 ${className ?? ""}`} />
  );
}
export default function LeasesLoading() {
  return (
    <div className="flex-1 p-6 space-y-5 max-w-7xl">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <CC className="h-7 w-24" />
          <CC className="h-4 w-52" />
        </div>
        <CC className="h-9 w-32 rounded-lg" />
      </div>
      <div className="flex flex-wrap gap-3">
        <CC className="h-9 w-64 rounded-lg" />
        {[undefined, undefined, undefined, undefined].map((a, d) => (
          <CC key={d} className="h-9 w-24 rounded-lg" />
        ))}
      </div>
      <div className="space-y-3">
        {[...Array(6)].map((a, d) => (
          <div
            key={d}
            className="rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5"
          >
            <div className="flex items-start gap-4">
              <CC className="h-10 w-10 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <CC className="h-4 w-44" />
                  <CC className="h-6 w-16 rounded-full" />
                </div>
                <div className="flex flex-wrap gap-4">
                  <CC className="h-3 w-32" />
                  <CC className="h-3 w-28" />
                  <CC className="h-3 w-24" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
