// Reconstructed from the production build (module 638490).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET(e) {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const a = t.user.id;
  const s = new TextEncoder();
  const l = new ReadableStream({
    async start(t) {
      let n = false;
      const r = (e, a) => {
        if (!n) {
          try {
            t.enqueue(
              s.encode(`event: ${e}
data: ${JSON.stringify(a)}

`),
            );
          } catch {
            n = true;
          }
        }
      };
      const i = async () => {
        if (!n) {
          try {
            const e = { OR: [{ userId: a }, { userId: null }] };
            const [t, n] = await Promise.all([
              prisma.notification.findMany({ where: e, orderBy: { createdAt: "desc" }, take: 20 }),
              prisma.notification.count({ where: { ...e, read: false } }),
            ]);
            r("notifications", { notifications: t, unreadCount: n });
          } catch {
            r("notifications", { notifications: [], unreadCount: 0 });
          }
        }
      };
      await i();
      const l = setInterval(async () => {
        if (n) {
          clearInterval(l);
        } else {
          r("ping", { ts: Date.now() });
          await i();
        }
      }, 15e3);
      e.signal.addEventListener("abort", () => {
        n = true;
        clearInterval(l);
        try {
          t.close();
        } catch {}
      });
    },
  });
  return new Response(l, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
