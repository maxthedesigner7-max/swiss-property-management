// Reconstructed from the production build (module 782630).
import Default from "@dropbox/sign";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand, leaseInActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const d = z.object({
  signerEmail: z.string().email(),
  signerName: z.string().min(1),
  documentUrl: z.string().url().optional(),
  message: z.string().max(500).optional(),
});
export const POST = withErrorHandler(async function POST(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const r = await e.json();
  const l = d.safeParse(r);
  if (!l.success) {
    return NextResponse.json({ error: l.error.flatten() }, { status: 400 });
  }
  const m = await prisma.lease.findUnique({
    where: { id: id },
    include: { tenant: true, unit: { include: { property: true } } },
  });
  if (!m) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const h = await getActiveBrand();
  if (h && m.unit.property.brand !== h) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const { signerEmail, signerName, documentUrl, message } = l.data;
  const x = await prisma.signatureRequest.create({
    data: {
      leaseId: id,
      signerEmail: signerEmail,
      signerName: signerName,
      documentUrl: documentUrl ?? null,
      status: "PENDING",
      expiresAt: new Date(Date.now() + 2592e6),
    },
  });
  const v = (function () {
    const e = process.env.DROPBOX_SIGN_API_KEY;
    if (!e) {
      return null;
    }
    const t = new Default.SignatureRequestApi();
    t.username = e;
    return t;
  })();
  if (v && documentUrl) {
    try {
      const e = {
        title: `Lease Agreement — ${m.unit.property.name} Unit ${m.unit.unitNumber}`,
        subject: "Please sign your lease agreement",
        message:
          message ??
          `Dear ${signerName}, please review and sign your lease agreement for Unit ${m.unit.unitNumber} at ${m.unit.property.name}.`,
        signers: [{ emailAddress: signerEmail, name: signerName, order: 0 }],
        fileUrls: [documentUrl],
        testMode: false,
      };
      const t = await v.signatureRequestSend(e);
      const a = t.body.signatureRequest?.signatureRequestId;
      await prisma.signatureRequest.update({
        where: { id: x.id },
        data: { status: "SENT", externalId: a ?? null },
      });
    } catch (e) {
      console.error("[dropbox-sign] Failed to send:", e);
    }
  }
  return NextResponse.json(x);
});
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!(await leaseInActiveBrand(id))) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const r = await prisma.signatureRequest.findMany({
    where: { leaseId: id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(r);
});
