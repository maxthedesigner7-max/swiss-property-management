"use client";
// Reconstructed from the production build (module 327582).
import {
  ArrowRight,
  CircleNotch,
  House,
} from "@phosphor-icons/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Footer } from "@/components/layout/Footer";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { trackSpotlight } from "@/components/ui/dash-card";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn, getInitials } from "@/lib/utils";
function CF({ name, description, stats, isCurrent, loading, disabled, accent, mark, onSelect }) {
  return (
    <button
      onClick={onSelect}
      onPointerMove={trackSpotlight}
      disabled={disabled}
      className={cn(
        "dash-card dash-card--interactive group relative flex flex-col gap-4 text-left rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm px-6 py-6 transition-all duration-200",
        "hover:-translate-y-1 hover:shadow-lg hover:border-zinc-300 dark:hover:border-zinc-700",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
        disabled && "opacity-60 cursor-not-allowed hover:translate-y-0 hover:shadow-sm",
      )}
    >
      {isCurrent && (
        <span className="absolute top-4 right-4 text-[10px] font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
          Current
        </span>
      )}
      <div className="h-11 flex items-center">{mark}</div>
      <div>
        <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">{name}</p>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
          {description}
        </p>
      </div>
      <div className="flex items-center gap-5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <CH label="Properties" value={stats.properties} />
        <CH label="Units" value={stats.units} />
        <CH label="Occupied" value={`${stats.occupancyRate}%`} />
      </div>
      <div
        className={cn(
          "flex items-center gap-1.5 text-sm font-semibold transition-opacity",
          accent === "blue"
            ? "text-blue-600 dark:text-blue-400"
            : "text-amber-600 dark:text-amber-400",
          loading ? "opacity-100" : "opacity-0 group-hover:opacity-100",
        )}
      >
        {loading ? (
          <>
            <CircleNotch className="w-4 h-4 animate-spin" />
            {" Opening…"}
          </>
        ) : (
          <>
            {"Continue "}
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </div>
    </button>
  );
}
function CH({ label, value }) {
  return (
    <div>
      <p className="text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-100 leading-none">
        {value}
      </p>
      <p className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-500 mt-1">
        {label}
      </p>
    </div>
  );
}
export function WorkspacePicker({ swissProperties, swissHomes, currentBrand }) {
  const c = useRouter();
  const { data } = useSession();
  const [h, g] = useState(null);
  const [x, v] = useState("");
  async function b(e) {
    v("");
    g(e);
    try {
      if (
        !(
          await fetch("/api/workspace/switch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ brand: e }),
          })
        ).ok
      ) {
        throw Error("Failed to switch workspace.");
      }
      c.push("/");
      c.refresh();
    } catch {
      v("Something went wrong. Please try again.");
      g(null);
    }
  }
  return (
    <div className="flex flex-col min-h-screen bg-zinc-100 dark:bg-zinc-950">
      <header className="h-14 bg-zinc-50 dark:bg-zinc-900 flex items-center justify-between px-6 shrink-0 shadow-[0_4px_14px_rgba(24,24,27,0.06)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
        <img src="/logo_cropped.png" alt="Swiss Properties" className="h-8 w-auto object-contain" />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-linear-to-br from-blue-500 to-indigo-600 text-white text-xs font-semibold">
              {getInitials(data?.user?.name ?? "User")}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>
      <main className="dash-hero dash-hero--flush flex-1 flex flex-col items-center justify-center px-6 py-16">
        <span aria-hidden="true" className="dash-hero-glow -left-24 -top-32 h-96 w-96 bg-sky-400/30" />
        <span aria-hidden="true" className="dash-hero-glow -bottom-40 -right-24 h-[28rem] w-[28rem] bg-fuchsia-500/25 [animation-delay:-6s]" />
        <span aria-hidden="true" className="dash-hero-glow -top-40 left-1/3 h-80 w-80 bg-violet-500/30 [animation-delay:-11s]" />
        <div className="dash-enter text-center mb-10 relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-200 mb-3">
            One login, two portfolios
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white mb-3">
            Which workspace would you like to open?
          </h1>
          <p className="text-sm text-blue-100/75 max-w-md mx-auto">
            Pick a workspace to continue — everything inside will be scoped to it. You can switch
            anytime from the top bar.
          </p>
        </div>
        <div className="dash-enter grid grid-cols-1 sm:grid-cols-2 gap-5 relative w-full max-w-2xl [--i:2]">
          <CF
            brand="SWISS_PROPERTIES"
            name="Swiss Properties"
            description="Long-term residential & commercial leasing portfolio."
            stats={swissProperties}
            isCurrent={currentBrand === "SWISS_PROPERTIES"}
            loading={h === "SWISS_PROPERTIES"}
            disabled={h !== null}
            accent="blue"
            onSelect={() => b("SWISS_PROPERTIES")}
            mark={<img src="/logo_cropped.png" alt="" className="h-10 w-auto object-contain" />}
          />
          <CF
            brand="SWISS_HOMES"
            name="Swiss Homes"
            description="Short-stay & holiday home portfolio."
            stats={swissHomes}
            isCurrent={currentBrand === "SWISS_HOMES"}
            loading={h === "SWISS_HOMES"}
            disabled={h !== null}
            accent="amber"
            onSelect={() => b("SWISS_HOMES")}
            mark={
              <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/40 ring-1 ring-amber-100 dark:ring-amber-900/30 flex items-center justify-center">
                <House className="w-6 h-6 text-amber-600 dark:text-amber-400" weight="duotone" />
              </div>
            }
          />
        </div>
        {x && (
          <p className="mt-6 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-4 py-2">
            {x}
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}
