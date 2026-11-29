import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { APK_FILE_NAME } from "@/content/android";

/** `<data dir>/downloads/millionaire.apk` — next to the SQLite file, on the Docker volume. */
export function apkPath(): string {
  const dbPath = process.env.DATABASE_PATH ?? "./data/app.db";
  return path.resolve(path.dirname(dbPath), "downloads", APK_FILE_NAME);
}

export interface ApkInfo {
  size: number;
  mtime: Date;
}

/** Size and last update of the APK, or null when it has not been fetched onto this server yet. */
export async function apkInfo(): Promise<ApkInfo | null> {
  try {
    const st = await fs.stat(apkPath());
    if (!st.isFile() || st.size === 0) return null;
    return { size: st.size, mtime: st.mtime };
  } catch {
    return null;
  }
}
