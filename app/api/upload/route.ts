// Reconstructed from the production build (module 375751).
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import path from "path";
import { authOptions } from "@/lib/auth";
import { withErrorHandler } from "@/lib/api-handler";
const p = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "txt",
};
const c = [
  { mime: "application/pdf", offset: 0, bytes: [37, 80, 68, 70] },
  { mime: "image/jpeg", offset: 0, bytes: [255, 216, 255] },
  { mime: "image/png", offset: 0, bytes: [137, 80, 78, 71] },
  { mime: "image/gif", offset: 0, bytes: [71, 73, 70] },
  { mime: "image/webp", offset: 8, bytes: [87, 69, 66, 80] },
  { mime: "application/msword", offset: 0, bytes: [208, 207, 17, 224] },
  {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    offset: 0,
    bytes: [80, 75, 3, 4],
  },
];
export const POST = withErrorHandler(async function POST(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const t = (await e.formData()).get("file");
    if (!t) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (t.size > 0xa00000) {
      return NextResponse.json({ error: "File exceeds the 10 MB size limit." }, { status: 413 });
    }
    const a = await t.arrayBuffer();
    const n = Buffer.from(a);
    const o = (function (e) {
      for (let t of c) {
        const a = e.slice(t.offset, t.offset + t.bytes.length);
        if (t.bytes.every((e, t) => a[t] === e)) {
          return t.mime;
        }
      }
      return e.slice(0, 512).every((e) => e >= 9 && e < 128) ? "text/plain" : null;
    })(n);
    if (!o || !(o in p)) {
      return NextResponse.json(
        { error: "File type not allowed. Accepted: PDF, images, Word documents, plain text." },
        { status: 415 },
      );
    }
    const u = p[o];
    const d = `${randomUUID()}.${u}`;
    const f = path.join(process.cwd(), "private", "uploads");
    await mkdir(f, { recursive: true });
    const m = path.join(f, d);
    await writeFile(m, n);
    return NextResponse.json({ url: `/api/documents/serve/${d}` });
  } catch (t) {
    const e = t instanceof Error ? t.message : "Upload failed";
    console.error("Upload error:", t);
    return NextResponse.json({ error: e }, { status: 500 });
  }
});
