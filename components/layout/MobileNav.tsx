"use client";
import { List } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

const MobileNavContext = createContext<{ open: boolean; setOpen: (open: boolean) => void }>({
  open: false,
  setOpen: () => {},
});

/** Whether the phone-size navigation drawer is open. It closes on every page change. */
export function MobileNavProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  return <MobileNavContext.Provider value={{ open, setOpen }}>{children}</MobileNavContext.Provider>;
}

export function useMobileNav() {
  return useContext(MobileNavContext);
}

/** The header's menu button; only shown below the md breakpoint, where the sidebar is a drawer. */
export function MobileNavButton() {
  const { open, setOpen } = useMobileNav();
  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      aria-label="Open menu"
      aria-expanded={open}
      aria-controls="mobile-nav"
      className="md:hidden -ml-1 p-2 rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
    >
      <List className="w-5 h-5" />
    </button>
  );
}
