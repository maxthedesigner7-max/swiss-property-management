// Reconstructed from the production build (module 452524).
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { WorkspacePicker } from "@/components/workspace/WorkspacePicker";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Choose Workspace" };
async function l(a) {
  const [b, c, d] = await Promise.all([
    prisma.property.count({ where: { brand: a } }),
    prisma.unit.count({ where: { property: { brand: a } } }),
    prisma.unit.count({ where: { property: { brand: a }, status: "OCCUPIED" } }),
  ]);
  const e = c > 0 ? Math.round((d / c) * 100) : 0;
  return { properties: b, units: c, occupancyRate: e };
}
async function WorkspacePage() {
  if (!(await getServerSession(authOptions))) {
    redirect("/login");
  }
  const [a, b, c] = await Promise.all([l("SWISS_PROPERTIES"), l("SWISS_HOMES"), getActiveBrand()]);
  return <WorkspacePicker swissProperties={a} swissHomes={b} currentBrand={c} />;
}
export default WorkspacePage;
export const dynamic = "force-dynamic";
