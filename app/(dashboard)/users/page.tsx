// Reconstructed from the production build (module 91125).
import { TopBar } from "@/components/layout/TopBar";
import { UserManagement } from "@/components/users/UserManagement";

export const metadata = { title: "Users" };
export default function UsersPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="User Management" />
      <UserManagement />
    </div>
  );
}
