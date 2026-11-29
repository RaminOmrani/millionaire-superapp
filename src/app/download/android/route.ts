import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { APK_FILE_NAME } from "@/content/android";
import { apkInfo, apkPath } from "@/lib/apk";

export const dynamic = "force-dynamic";

function headers(size: number, mtime: Date): HeadersInit {
  return {
    "Content-Type": "application/vnd.android.package-archive",
    "Content-Disposition": `attachment; filename="${APK_FILE_NAME}"`,
    "Content-Length": String(size),
    "Last-Modified": mtime.toUTCString(),
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
  };
}

const notFound = () =>
  new Response("فایل نصبی اندروید هنوز آماده نیست. / The Android APK is not available yet.", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });

/** Serves the signed APK that `deploy/fetch-apk.sh` placed in `<data dir>/downloads/`. Streamed, never buffered. */
export async function GET() {
  const info = await apkInfo();
  if (!info) return notFound();
  const stream = Readable.toWeb(createReadStream(apkPath())) as ReadableStream<Uint8Array>;
  return new Response(stream, { headers: headers(info.size, info.mtime) });
}

export async function HEAD() {
  const info = await apkInfo();
  if (!info) return new Response(null, { status: 404 });
  return new Response(null, { headers: headers(info.size, info.mtime) });
}
