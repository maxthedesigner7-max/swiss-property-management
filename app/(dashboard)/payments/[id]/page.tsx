// Reconstructed from the production build (module 124629).
import { TopBar } from "@/components/layout/TopBar";
import { PaymentDetail } from "@/components/payments/PaymentDetail";

export const metadata = { title: "Payment Details" };
async function PaymentsPage({ params }) {
  const { id } = await params;
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Payment Details" />
      <PaymentDetail id={id} />
    </div>
  );
}
export default PaymentsPage;
