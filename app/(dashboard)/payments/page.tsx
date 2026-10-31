// Reconstructed from the production build (module 126383).
import { TopBar } from "@/components/layout/TopBar";
import { PaymentsList } from "@/components/payments/PaymentsList";

export const metadata = { title: "Payments" };
export default function PaymentsPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Payments" />
      <PaymentsList />
    </div>
  );
}
