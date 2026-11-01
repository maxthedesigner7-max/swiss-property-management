import { Footer } from "@/components/layout/Footer";
import { GlobalHeader } from "@/components/layout/GlobalHeader";
import { MobileNavProvider } from "@/components/layout/MobileNav";
import { MobileSidebar, Sidebar } from "@/components/layout/Sidebar";
import { WorkspaceProvider } from "@/components/layout/WorkspaceContext";
import { SearchProvider } from "@/components/search/SearchProvider";
import { CommandPaletteLoader } from "@/components/ui/command-palette-loader";
import { getActiveBrand } from "@/lib/brand";

/**
 * The staff app shell: a full-height sidebar on the left; on the right one scroll area holding the
 * top bar (pinned, frosted over the page scrolling underneath), the page, and the footer at its end.
 */
async function StaffLayout({ children }: { children: React.ReactNode }) {
  const brand = await getActiveBrand();
  return (
    <SearchProvider>
      <MobileNavProvider>
        <WorkspaceProvider brand={brand}>
          <div className="flex h-full min-h-screen">
            <Sidebar />
            <div id="app-scroll" className="flex min-w-0 flex-1 flex-col overflow-auto bg-[var(--dash-canvas)]">
              <GlobalHeader />
              <main className="dash-root flex-[1_0_auto]">{children}</main>
              <Footer />
            </div>
          </div>
          <MobileSidebar />
        </WorkspaceProvider>
      </MobileNavProvider>
      <CommandPaletteLoader />
    </SearchProvider>
  );
}
export default StaffLayout;
