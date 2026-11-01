"use client";
// Reconstructed from the production build (module 523426).
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CircleNotch, EnvelopeSimple, Eye, EyeSlash, LockSimple } from "@phosphor-icons/react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthBackdrop } from "@/components/layout/AuthBackdrop";
const h = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
export default function LoginPage() {
  const g = useRouter();
  const [y, b] = useState(null);
  const [x, v] = useState(false);
  const [C, A] = useState("");
  const [w, j] = useState(null);
  const [E, N] = useState(false);
  const [S, Z] = useState(false);
  const [M, k] = useState(false);
  const [_, R] = useState(0);
  const F = useRef(null);
  const P = _ > 0;
  const I = useCallback(() => {
    R(900);
    if (F.current) {
      clearInterval(F.current);
    }
    F.current = setInterval(() => {
      R((e) => (e <= 1 ? (clearInterval(F.current), (F.current = null), b(null), 0) : e - 1));
    }, 1e3);
  }, []);
  useEffect(
    () => () => {
      if (F.current) {
        clearInterval(F.current);
      }
    },
    [],
  );
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(h) });
  const B = useCallback(
    async (e) => {
      b(null);
      const t = await signIn("credentials", {
        email: e.email,
        password: e.password,
        redirect: false,
      });
      if (t?.error === "2FA_REQUIRED") {
        j(e);
        v(true);
        return;
      }
      if (t?.error === "TOO_MANY_ATTEMPTS") {
        I();
        b("Too many login attempts.");
      } else {
        if (t?.error) {
          b("Invalid email or password");
        } else {
          g.push("/workspace");
          g.refresh();
        }
      }
    },
    [g, I],
  );
  const U = useCallback((e) => handleSubmit(B)(e), [handleSubmit, B]);
  const _z = async () => {
    if (!w || !C.trim()) {
      return;
    }
    N(true);
    b(null);
    const e = await signIn("credentials", {
      email: w.email,
      password: w.password,
      twoFactorToken: C.trim(),
      redirect: false,
    });
    N(false);
    if (e?.error) {
      b("Invalid 2FA code. Please try again.");
    } else {
      if (M) {
        document.cookie = "remember_device_pending=1; path=/; max-age=60; SameSite=Strict";
      }
      g.push("/workspace");
      g.refresh();
    }
  };
  const lockMinutes = Math.floor(_ / 60).toString().padStart(2, "0");
  const lockSeconds = (_ % 60).toString().padStart(2, "0");
  const errorBox = (message: string, countdown = false) => (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
      <p>{message}</p>
      {countdown && <p className="mt-1 font-medium tabular-nums">{`Try again in ${lockMinutes}:${lockSeconds}`}</p>}
    </div>
  );
  return (
    <AuthBackdrop>
      {x ? (
        <>
          <h1 className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em]">Two-factor authentication</h1>
          <p className="mt-2 text-[15px] text-zinc-600 dark:text-zinc-400">Enter the 6-digit code from your authenticator app.</p>
          <div className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="twoFactorCode">Authentication code</Label>
              <Input
                id="twoFactorCode"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={8}
                value={C}
                onChange={(e) => A(e.target.value)}
                autoFocus={true}
                className="h-11 tracking-[0.3em]"
              />
            </div>
            <label className="flex cursor-pointer select-none items-center gap-2">
              <input type="checkbox" className="h-4 w-4 rounded border-zinc-300" checked={M} onChange={(e) => k(e.target.checked)} />
              <span className="text-sm text-zinc-700 dark:text-zinc-300">Remember this device for 30 days</span>
            </label>
            {y && errorBox(y)}
            <Button className="h-11 w-full text-[15px]" disabled={E} onClick={_z}>
              {E ? (
                <>
                  <CircleNotch className="animate-spin" />
                  Verifying…
                </>
              ) : (
                "Verify"
              )}
            </Button>
            <button
              type="button"
              className="w-full text-center text-sm font-semibold text-brand-ink hover:underline"
              onClick={() => {
                v(false);
                j(null);
                b(null);
              }}
            >
              Back to sign in
            </button>
          </div>
        </>
      ) : (
        <>
          <h1 className="font-display text-[30px] font-bold leading-tight tracking-[-0.02em]">Welcome back</h1>
          <p className="mt-2 text-[15px] text-zinc-600 dark:text-zinc-400">Sign in to manage your properties, tenants and rent.</p>
          <form onSubmit={U} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <EnvelopeSimple className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-zinc-500" />
                <Input id="email" type="email" autoComplete="email" placeholder="you@company.com" className="h-11 pl-10" {...register("email")} />
              </div>
              {errors.email && <p className="text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="password">Password</Label>
                <Link href="/forgot-password" className="text-[13px] font-semibold text-brand-ink hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <LockSimple className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-zinc-500" />
                <Input
                  id="password"
                  type={S ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="h-11 pl-10 pr-11"
                  {...register("password")}
                />
                <button
                  type="button"
                  className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-white/10 dark:hover:text-zinc-200"
                  onClick={() => Z((e) => !e)}
                  tabIndex={-1}
                  aria-label={S ? "Hide password" : "Show password"}
                >
                  {S ? <EyeSlash className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600 dark:text-red-400">{errors.password.message}</p>}
            </div>
            {y && errorBox(y, P)}
            <Button type="submit" className="h-11 w-full text-[15px]" disabled={isSubmitting || P}>
              {isSubmitting ? (
                <>
                  <CircleNotch className="animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight weight="bold" />
                </>
              )}
            </Button>
          </form>
          <p className="mt-8 text-center text-[13px] text-zinc-600 dark:text-zinc-400">
            {"Tenant or owner? Use the "}
            <Link href="/portal/login" className="font-semibold text-brand-ink hover:underline">
              tenant portal
            </Link>
            {" or the "}
            <Link href="/owner/login" className="font-semibold text-brand-ink hover:underline">
              owner portal
            </Link>
            .
          </p>
        </>
      )}
    </AuthBackdrop>
  );
}
