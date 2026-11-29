import fs from "node:fs/promises";
import { Readable } from "node:stream";
import { APK_FILE_NAME } from "@/content/android";
import { apkPath } from "@/lib/apk";

export const dynamic = "force-dynamic";

function headers(size: number, mtime: Date): Record<string, string> {
  return {
    "Content-Type": "application/vnd.android.package-archive",
    "Content-Disposition": `attachment; filename="${APK_FILE_NAME}"`,
    "Content-Length": String(size),
    "Last-Modified": mtime.toUTCString(),
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
  };
}

const notFound = (body: boolean) =>
  new Response(body ? "فایل نصبی اندروید هنوز آماده نیست. / The Android APK is not available yet." : null, {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });

type Range = { start: number; end: number } | "invalid" | null;

/** A single `bytes=a-b` / `bytes=a-` / `bytes=-n` range (multi-range requests get the whole file). */
function parseRange(header: string | null, size: number): Range {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m) return null;
  const [, a, b] = m;
  if (a === "" && b === "") return null;
  let start: number;
  let end: number;
  if (a === "") {
    const n = Number(b);
    if (n === 0) return "invalid";
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = Number(a);
    end = b === "" ? size - 1 : Math.min(Number(b), size - 1);
  }
  if (start >= size || start > end) return "invalid";
  return { start, end };
}

/**
 * Serves the signed APK that `deploy/fetch-apk.sh` placed in `<data dir>/downloads/`. Streamed, never buffered.
 * The file is opened once and stat'ed through the handle, so headers and body always describe the same file even
 * if the script swaps in a new APK meanwhile. Supports a single byte range so a dropped download can resume.
 */
async function serve(req: Request, body: boolean): Promise<Response> {
  let fh: fs.FileHandle;
  try {
    fh = await fs.open(apkPath(), "r");
  } catch {
    return notFound(body);
  }
  let keepOpen = false;
  try {
    const st = await fh.stat();
    if (!st.isFile() || st.size === 0) return notFound(body);

    const base = headers(st.size, st.mtime);
    // A range is honoured only while the file is unchanged since the client's first part (If-Range).
    const ifRange = req.headers.get("if-range");
    const range = ifRange && ifRange !== base["Last-Modified"] ? null : parseRange(req.headers.get("range"), st.size);

    if (range === "invalid") {
      return new Response(null, { status: 416, headers: { ...base, "Content-Length": "0", "Content-Range": `bytes */${st.size}` } });
    }

    const status = range ? 206 : 200;
    const h = range
      ? { ...base, "Content-Length": String(range.end - range.start + 1), "Content-Range": `bytes ${range.start}-${range.end}/${st.size}` }
      : base;
    if (!body) return new Response(null, { status, headers: h });

    // The stream owns the handle from here on and closes it when it ends, errors or is cancelled.
    const stream = fh.createReadStream(range ? { start: range.start, end: range.end } : {});
    keepOpen = true;
    return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, { status, headers: h });
  } finally {
    if (!keepOpen) await fh.close().catch(() => undefined);
  }
}

export function GET(req: Request) {
  return serve(req, true);
}

export function HEAD(req: Request) {
  return serve(req, false);
}
