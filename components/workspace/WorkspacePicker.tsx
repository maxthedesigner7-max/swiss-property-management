"use client";
import { ArrowRight, CheckCircle, CircleNotch, HouseLine } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { Footer } from "@/components/layout/Footer";
import { AccountMenu } from "@/components/layout/GlobalHeader";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

type Brand = "SWISS_PROPERTIES" | "SWISS_HOMES";
interface WorkspaceStats {
  properties: number;
  units: number;
  occupancyRate: number;
}

function Stat({ label, value, first = false }: { label: string; value: ReactNode; first?: boolean }) {
  return (
    <div className={cn("min-w-0 px-3", !first && "border-l border-zinc-200 dark:border-white/10")}>
      <dt className="truncate text-[10px] font-semibold uppercase tracking-[0.05em] text-zinc-600 dark:text-zinc-400">{label}</dt>
      <dd className="mt-1 font-display text-lg font-bold tabular-nums text-zinc-950 dark:text-zinc-50">{value}</dd>
    </div>
  );
}

/** One workspace: its mark, name and purpose, live counts, and the button that opens it. */
function WorkspaceCard({
  name,
  description,
  mark,
  stats,
  isCurrent,
  loading,
  disabled,
  index,
  onSelect,
}: {
  name: string;
  description: string;
  mark: ReactNode;
  stats: WorkspaceStats;
  isCurrent: boolean;
  loading: boolean;
  disabled: boolean;
  index: number;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      style={{ "--i": index } as React.CSSProperties}
      className={cn(
        "dash-card dash-enter lift group flex flex-col gap-5 p-6 text-left",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30",
        isCurrent && "border-brand-300 dark:border-brand-500/40",
        disabled && !loading && "cursor-not-allowed opacity-60",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        {mark}
        {isCurrent && (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            <CheckCircle className="h-3.5 w-3.5 text-brand-fill" weight="fill" />
            Current
          </span>
        )}
      </div>
      <div>
        <p className="font-display text-xl font-bold tracking-[-0.01em] text-zinc-950 dark:text-zinc-50">{name}</p>
        <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{description}</p>
      </div>
      <dl className="grid grid-cols-3 rounded-[10px] bg-[var(--surface-sunken)] py-3">
        <Stat label="Properties" value={stats.properties} first />
        <Stat label="Units" value={stats.units} />
        <Stat label="Occupied" value={`${stats.occupancyRate}%`} />
      </dl>
      <span
        className={cn(
          "mt-auto flex h-11 items-center justify-center gap-2 rounded-[10px] text-sm font-semibold transition-colors",
          isCurrent
            ? "bg-primary text-primary-foreground shadow-[0_1px_2px_rgb(16_24_20/0.08),0_4px_12px_-4px_rgb(227_112_22/0.45)] group-hover:bg-primary/90"
            : "border border-[#dadddb] bg-[var(--surface-sunken)] text-zinc-950 group-hover:border-brand-300 group-hover:bg-brand-soft dark:border-white/10 dark:text-zinc-100",
        )}
      >
        {loading ? (
          <>
            <CircleNotch className="h-4 w-4 animate-spin" />
            Opening…
          </>
        ) : (
          <>
            {isCurrent ? "Continue" : "Open workspace"}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" weight="bold" />
          </>
        )}
      </span>
    </button>
  );
}

/** The page shown after sign-in (and from the sidebar's workspace switch): pick the portfolio to open. */
export function WorkspacePicker({
  swissProperties,
  swissHomes,
  currentBrand,
}: {
  swissProperties: WorkspaceStats;
  swissHomes: WorkspaceStats;
  currentBrand: Brand | null;
}) {
  const router = useRouter();
  const [opening, setOpening] = useState<Brand | null>(null);
  const [error, setError] = useState("");
  async function open(brand: Brand) {
    setError("");
    setOpening(brand);
    try {
      const response = await fetch("/api/workspace/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand: brand }),
      });
      if (!response.ok) {
        throw Error("Failed to switch workspace.");
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setOpening(null);
    }
  }
  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--dash-canvas)]">
      <div aria-hidden="true" className="auth-wash pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <div aria-hidden="true" className="workspace-dots pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <header className="app-bar sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--shell-border)] px-4 sm:px-6 lg:px-8">
        <img src="/logo_cropped.png" alt="Swiss Properties" className="h-8 w-auto object-contain dark:rounded-md dark:bg-[#ffffff] dark:p-1" />
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <AccountMenu />
        </div>
      </header>

      <main className="relative flex flex-1 flex-col items-center justify-center px-4 py-14 sm:px-6">
        <div className="dash-enter mb-10 max-w-2xl text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-soft px-3 py-1 text-xs font-semibold text-zinc-900 dark:border-brand-500/30 dark:text-zinc-100">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-fill" />
            One login · two portfolios
          </p>
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-zinc-950 [text-wrap:balance] sm:text-4xl dark:text-zinc-50">
            Which workspace would you like to open?
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-[15px] text-zinc-600 dark:text-zinc-400">
            Everything you see next is limited to the workspace you pick. You can switch any time from the top of the menu.
          </p>
        </div>
        <div className="grid w-full max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
          <WorkspaceCard
            index={1}
            name="Swiss Properties"
            description="Long-term residential and commercial leasing portfolio."
            mark={
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-[var(--shell-border)] bg-[#ffffff] shadow-sm">
                <img src="/brand/mark.png" alt="" className="h-8 w-auto" />
              </span>
            }
            stats={swissProperties}
            isCurrent={currentBrand === "SWISS_PROPERTIES"}
            loading={opening === "SWISS_PROPERTIES"}
            disabled={opening !== null}
            onSelect={() => open("SWISS_PROPERTIES")}
          />
          <WorkspaceCard
            index={2}
            name="Swiss Homes"
            description="Short-stay and holiday home portfolio."
            mark={
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-soft text-brand-fill shadow-sm">
                <HouseLine className="h-7 w-7" />
              </span>
            }
            stats={swissHomes}
            isCurrent={currentBrand === "SWISS_HOMES"}
            loading={opening === "SWISS_HOMES"}
            disabled={opening !== null}
            onSelect={() => open("SWISS_HOMES")}
          />
        </div>
        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}
