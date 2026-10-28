// Reconstructed from the production build (module 970065).
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
export const Card = forwardRef(({ className, ...t }, r) => (
  <div
    ref={r}
    className={cn("rounded-lg border bg-card text-card-foreground shadow-sm hover-card", className)}
    {...t}
  />
));
Card.displayName = "Card";
export const CardHeader = forwardRef(({ className, ...t }, r) => (
  <div ref={r} className={cn("flex flex-col space-y-1.5 p-6", className)} {...t} />
));
CardHeader.displayName = "CardHeader";
export const CardTitle = forwardRef(({ className, ...t }, r) => (
  <h3
    ref={r}
    className={cn("text-2xl font-semibold leading-none tracking-tight", className)}
    {...t}
  />
));
CardTitle.displayName = "CardTitle";
forwardRef(({ className, ...t }, r) => (
  <p ref={r} className={cn("text-sm text-muted-foreground", className)} {...t} />
)).displayName = "CardDescription";
export const CardContent = forwardRef(({ className, ...t }, r) => (
  <div ref={r} className={cn("p-6 pt-0", className)} {...t} />
));
CardContent.displayName = "CardContent";
forwardRef(({ className, ...t }, r) => (
  <div ref={r} className={cn("flex items-center p-6 pt-0", className)} {...t} />
)).displayName = "CardFooter";
