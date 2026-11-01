import type { Metadata } from "next";
import { TopBar } from "@/components/layout/TopBar";
import { ContractEditor } from "@/components/contracts/ContractEditor";
import type { ContractKind } from "@/lib/contracts/content";

interface EditContractPageProps {
  params: Promise<{ leaseId: string }>;
  searchParams?: Promise<{ kind?: string }>;
}

export const metadata: Metadata = {
  title: "Edit Contract",
};

export default async function EditContractPage({ params, searchParams }: EditContractPageProps) {
  const { leaseId } = await params;
  const query = searchParams ? await searchParams : {};
  const kind: ContractKind = query.kind === "hosting" ? "hosting" : "tenancy";

  return (
    <div className="flex flex-col h-full">
      <TopBar title={kind === "hosting" ? "Edit Hosting Contract" : "Edit Tenancy Agreement"} />
      <ContractEditor leaseId={leaseId} kind={kind} />
    </div>
  );
}
