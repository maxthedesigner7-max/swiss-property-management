"use client";
import { createContext, useContext } from "react";
import useSWR from "swr";

export const WORKSPACE_LABELS: Record<string, string> = {
  SWISS_PROPERTIES: "Swiss Properties",
  SWISS_HOMES: "Swiss Homes",
};

const WorkspaceContext = createContext<string | null>(null);

/** The active workspace (brand cookie, read by the server layout) for the shell's client parts. */
export function WorkspaceProvider({ brand, children }: { brand: string | null; children: React.ReactNode }) {
  return <WorkspaceContext.Provider value={brand}>{children}</WorkspaceContext.Provider>;
}

/** "Swiss Properties" / "Swiss Homes" (or "Workspace" before one is chosen). */
export function useWorkspaceName() {
  const brand = useContext(WorkspaceContext);
  return (brand && WORKSPACE_LABELS[brand]) || "Workspace";
}

export interface NavSummary {
  counts: { properties: number; tenants: number; leases: number; overduePayments: number };
  rent: { month: string; billed: number; collected: number };
}

/** Menu counts and this month's rent (GET /api/nav-summary), refreshed every minute. */
export function useNavSummary() {
  const brand = useContext(WorkspaceContext);
  const { data } = useSWR<NavSummary>(brand ? "/api/nav-summary" : null, { refreshInterval: 60_000 });
  return data ?? null;
}
