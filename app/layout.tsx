import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { Providers } from "@/app/providers";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

// Body text in Inter; page titles, card titles and key figures in Plus Jakarta Sans (the
// `font-display` utility). Both are self-hosted by next/font at build time.
const inter = Inter({ subsets: ["latin"], variable: "--font-body-face" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-display-face" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full ${inter.variable} ${jakarta.variable}`} suppressHydrationWarning={true}>
      <body className={`${inter.className} h-full bg-gray-50 antialiased`}>
        <NextTopLoader color="#e37016" showSpinner={false} height={2} shadow={false} />
        <ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange={true}>
          <Providers>{children}</Providers>
        </ThemeProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
      navigator.serviceWorker.register('/sw.js');
    });
  }
`,
          }}
        />
      </body>
    </html>
  );
}
export const metadata: Metadata = {
  title: { default: "Swiss Properties | Property Management", template: "%s | Swiss Properties" },
  description:
    "Swiss Properties — a comprehensive property management system for tracking leases, tenants, maintenance, and payments.",
  manifest: "/manifest.json",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Swiss Properties | Property Management",
    description:
      "Comprehensive property management system for tracking leases, tenants, maintenance, and payments.",
    type: "website",
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Swiss Properties" },
};
export const viewport: Viewport = { themeColor: "#e37016", width: "device-width", initialScale: 1 };
