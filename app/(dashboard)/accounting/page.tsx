// Reconstructed from the production build (module 118356).
import { AccountingTabs } from "@/components/accounting/AccountingTabs";
import { TopBar } from "@/components/layout/TopBar";

export const metadata = { title: "Accounting" };
export default function AccountingPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Accounting" />
      <AccountingTabs />
    </div>
  );
}
