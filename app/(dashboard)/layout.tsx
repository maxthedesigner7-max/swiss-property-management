// Reconstructed from the production build (module 503605).
import { Footer } from "@/components/layout/Footer";
import { GlobalHeader } from "@/components/layout/GlobalHeader";
import { Sidebar } from "@/components/layout/Sidebar";
import { SearchProvider } from "@/components/search/SearchProvider";
import { CommandPalette } from "@/components/ui/command-palette";
import { getActiveBrand } from "@/lib/brand";
async function RootLayout({ children }) {
  const b = await getActiveBrand();
  return (
    <SearchProvider>
      <div className="flex flex-col h-full min-h-screen">
        <GlobalHeader activeBrand={b} />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <main className="flex-1 overflow-auto bg-white dark:bg-zinc-950">{children}</main>
            <Footer />
          </div>
        </div>
      </div>
      <CommandPalette />
    </SearchProvider>
  );
}
export default RootLayout;
