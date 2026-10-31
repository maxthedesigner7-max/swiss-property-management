// Reconstructed from the production build (module 737528).
import { AccountSettings } from "@/components/account/AccountSettings";
import { TopBar } from "@/components/layout/TopBar";

export const metadata = { title: "Account Settings" };
export default function AccountPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Account Settings" />
      <AccountSettings />
    </div>
  );
}
