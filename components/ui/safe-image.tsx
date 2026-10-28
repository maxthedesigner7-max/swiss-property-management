// Reconstructed from the production build (module 443977).
import { Buildings } from "@phosphor-icons/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
export function SafeImage({ src, alt, className, fallbackClassName }) {
  const [c, d] = useState(false);
  return !src || c ? (
    <div
      className={cn(
        "flex items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900",
        className,
        fallbackClassName,
      )}
      role="img"
      aria-label={alt}
    >
      <Buildings className="w-1/4 h-1/4 max-w-10 max-h-10 text-zinc-400 dark:text-zinc-600" />
    </div>
  ) : (
    <img src={src} alt={alt} className={className} onError={() => d(true)} />
  );
}
