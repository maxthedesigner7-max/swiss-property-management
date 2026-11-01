"use client";
// Last-resort error screen: shown when the root layout itself fails, so it renders its own
// <html>. (The rebuilt version inlined half of Sentry and crashed on `process.default`.)
import { captureException } from "@sentry/nextjs";
import { useEffect } from "react";

export default function RootGlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // A no-op when Sentry isn't configured (no NEXT_PUBLIC_SENTRY_DSN).
    captureException(error);
    console.error("Global error boundary caught:", error);
  }, [error]);
  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-7 h-7 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h2>
            <p className="text-gray-500 text-sm mb-6">
              An unexpected error occurred. The team has been notified.
            </p>
            <button
              onClick={reset}
              className="bg-brand-500 text-zinc-950 px-6 py-2.5 rounded-xl font-medium hover:bg-brand-400 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
