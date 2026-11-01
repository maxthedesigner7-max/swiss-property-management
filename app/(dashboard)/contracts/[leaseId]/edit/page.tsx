import type { Metadata } from "next";
import { TopBar } from "@/components/layout/TopBar";
import { ContractEditor } from "@/components/contracts/ContractEditor";

interface EditContractPageProps {
  params: Promise<{ leaseId: string }>;
}

export const metadata: Metadata = {
  title: "Edit Hosting Contract",
};

export default async function EditContractPage({ params }: EditContractPageProps) {
  const { leaseId } = await params;

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Edit Hosting Contract" />
      <ContractEditor leaseId={leaseId} />
    </div>
  );
}
