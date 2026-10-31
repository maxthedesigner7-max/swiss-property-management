"use client";
// Reconstructed from the production build (module 523426).
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleNotch, Eye, EyeSlash } from "@phosphor-icons/react";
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
  let e;
  let s;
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
  return (
    <AuthBackdrop>
      <div className="dash-enter w-full max-w-md">
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl shadow-black/40 ring-1 ring-white/10 overflow-hidden">
          <div
            style={{
              height: 170,
              backgroundImage: "url('/logo.png')",
              backgroundSize: "50%",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "center 50%",
            }}
            className="logo-plate"
            role="img"
            aria-label="Swiss Properties"
          />
          <div className="px-8 py-6">
            {x ? (
              <>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                  Two-factor authentication
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Enter the 6-digit code from your authenticator app.
                </p>
                <div className="space-y-4">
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
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 accent-orange-500"
                      checked={M}
                      onChange={(e) => k(e.target.checked)}
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Remember this device for 30 days
                    </span>
                  </label>
                  {y && (
                    <div className="p-3 rounded-md bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800">
                      <p className="text-sm text-red-600 dark:text-red-300">{y}</p>
                    </div>
                  )}
                  <Button className="w-full" disabled={E} onClick={_z}>
                    {E ? (
                      <>
                        <CircleNotch className="w-4 h-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify"
                    )}
                  </Button>
                  <button
                    type="button"
                    className="text-sm text-blue-600 hover:underline w-full text-center"
                    onClick={() => {
                      v(false);
                      j(null);
                      b(null);
                    }}
                  >
                    Back to login
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-1">Sign in</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Enter your credentials to access the system
                </p>
                <form onSubmit={U} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@example.com"
                      {...register("email")}
                    />
                    {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={S ? "text" : "password"}
                        placeholder="••••••••"
                        className="pr-10"
                        {...register("password")}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                        onClick={() => Z((e) => !e)}
                        tabIndex={-1}
                        aria-label={S ? "Hide password" : "Show password"}
                      >
                        {S ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-red-500">{errors.password.message}</p>
                    )}
                  </div>
                  {y && (
                    <div className="p-3 rounded-md bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800">
                      <p className="text-sm text-red-600 dark:text-red-300">{y}</p>
                      {P && (
                        <p className="text-sm text-red-600 dark:text-red-300 mt-1 font-medium tabular-nums">
                          {"Try again in "}
                          {
                            ((e = Math.floor(_ / 60)
                              .toString()
                              .padStart(2, "0")),
                            (s = (_ % 60).toString().padStart(2, "0")),
                            `${e}:${s}`)
                          }
                        </p>
                      )}
                    </div>
                  )}
                  <Button type="submit" className="w-full" disabled={isSubmitting || P}>
                    {isSubmitting ? (
                      <>
                        <CircleNotch className="w-4 h-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </Button>
                </form>
                <div className="mt-4 text-center">
                  <Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">
                    Forgot password?
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AuthBackdrop>
  );
}
