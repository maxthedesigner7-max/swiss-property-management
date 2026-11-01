import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import {
  CONTRACT_KINDS,
  type ContractKind,
  contractContentFor,
  contractContentSchema,
  hostFromSearch,
  loadLeaseForContract,
} from "@/lib/contracts/content";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ leaseId: string }> };

/** The lease, if it exists in the active workspace. */
async function leaseInWorkspace(leaseId: string) {
  const lease = await loadLeaseForContract(leaseId);
  if (!lease) {
    return null;
  }
  const brand = await getActiveBrand();
  return brand && lease.unit.property.brand !== brand ? null : lease;
}

/** Lightweight existence and workspace check for mutations. */
async function checkLeaseInWorkspace(leaseId: string) {
  const lease = await prisma.lease.findUnique({
    where: { id: leaseId },
    select: { id: true, unit: { select: { property: { select: { brand: true } } } } },
  });
  if (!lease) {
    return false;
  }
  const brand = await getActiveBrand();
  return !brand || lease.unit.property.brand === brand;
}

function kindOf(request: Request): ContractKind | null {
  const kind = new URL(request.url).searchParams.get("kind") ?? "";
  return (CONTRACT_KINDS as readonly string[]).includes(kind) ? (kind as ContractKind) : null;
}

const badKind = () => NextResponse.json({ error: "kind must be tenancy or hosting" }, { status: 400 });

/** The contract to edit: the saved edit, or built from the lease (?kind=tenancy|hosting). */
export const GET = withErrorHandler(async (request: Request, { params }: Context) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const kind = kindOf(request);
  if (!kind) {
    return badKind();
  }
  const lease = await leaseInWorkspace((await params).leaseId);
  if (!lease) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  return NextResponse.json(await contractContentFor(lease, kind, hostFromSearch(new URL(request.url).searchParams)));
});

/** Saves an edited contract, replacing any earlier edit of the same kind. */
export const PUT = withErrorHandler(async (request: Request, { params }: Context) => {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const kind = kindOf(request);
  if (!kind) {
    return badKind();
  }
  const { leaseId } = await params;
  if (!(await checkLeaseInWorkspace(leaseId))) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const body = await request.json();
  const parsed = contractContentSchema.safeParse(body?.content ?? body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "The contract could not be saved", issues: parsed.error.issues.slice(0, 5).map((issue) => `${issue.path.join(".")}: ${issue.message}`) },
      { status: 400 },
    );
  }
  if (parsed.data.kind !== kind) {
    return NextResponse.json({ error: "The contract kind does not match" }, { status: 400 });
  }
  const updatedBy = session.user?.name ?? session.user?.email ?? null;
  const saved = await prisma.contractEdit.upsert({
    where: { leaseId_kind: { leaseId, kind } },
    create: { leaseId, kind, content: parsed.data, updatedBy },
    update: { content: parsed.data, updatedBy },
  });
  await logAudit("UPDATE", "Contract", `${leaseId}:${kind}`, session.user?.id, session.user?.name, { kind, contractRef: parsed.data.contractRef });
  return NextResponse.json({ content: parsed.data, edited: true, updatedAt: saved.updatedAt.toISOString(), updatedBy: saved.updatedBy });
});

/** Discards the edit: the contract is built from the lease again. */
export const DELETE = withErrorHandler(async (request: Request, { params }: Context) => {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const kind = kindOf(request);
  if (!kind) {
    return badKind();
  }
  const lease = await leaseInWorkspace((await params).leaseId);
  if (!lease) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const { count } = await prisma.contractEdit.deleteMany({ where: { leaseId: lease.id, kind } });
  if (count) {
    await logAudit("DELETE", "Contract", `${lease.id}:${kind}`, session.user?.id, session.user?.name, { kind, reset: true });
  }
  return NextResponse.json(await contractContentFor(lease, kind, hostFromSearch(new URL(request.url).searchParams)));
});
