"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const loadPalette = () => import("@/components/ui/command-palette");
const CommandPalette = dynamic(() => loadPalette().then((module) => module.CommandPalette), { ssr: false });

/**
 * Keeps the command palette (a large module) out of every page's initial JavaScript:
 * it is fetched when the browser is idle, and mounted on the first ⌘K / Ctrl+K or
 * "open-command-palette" event, opening straight away. From then on it handles those itself.
 */
export function CommandPaletteLoader() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (mounted) {
      return;
    }
    const open = () => setMounted(true);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        open();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("open-command-palette", open);
    const preload = () => {
      loadPalette().catch(() => {});
    };
    const hasIdleCallback = typeof window.requestIdleCallback === "function";
    const idleHandle = hasIdleCallback ? window.requestIdleCallback(preload) : window.setTimeout(preload, 2000);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("open-command-palette", open);
      if (hasIdleCallback) {
        window.cancelIdleCallback(idleHandle);
      } else {
        window.clearTimeout(idleHandle);
      }
    };
  }, [mounted]);
  return mounted ? <CommandPalette defaultOpen /> : null;
}
