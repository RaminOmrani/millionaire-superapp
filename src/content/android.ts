/**
 * Android app (Trusted Web Activity wrapping this site) — fixed facts decided by Ramin.
 * The TWA project lives in `android/` and is built + signed by `.github/workflows/android.yml`.
 * Safe for client and server (no Node APIs here; file access is in `src/lib/apk.ts`).
 */
export const ANDROID_PACKAGE = "com.softmiliac.app";

/** SHA-256 fingerprint of the release signing certificate (public; the keystore itself is secret). */
export const ANDROID_CERT_SHA256 =
  "5E:38:DA:F4:C1:19:B0:24:BE:AD:62:AC:79:03:74:BD:55:E1:62:09:24:18:46:17:59:29:8B:D4:18:5C:6A:58";

/** Name of the APK in `<data dir>/downloads/` and of the GitHub Release asset. */
export const APK_FILE_NAME = "millionaire.apk";

/** Public URL the site serves the APK from (the file itself lives in the data volume). */
export const APK_DOWNLOAD_PATH = "/download/android";

/** Where CI publishes the signed APK; the VPS pulls it with `deploy/fetch-apk.sh`. */
export const APK_RELEASE_URL =
  "https://github.com/RaminOmrani/millionaire-superapp/releases/download/android-latest/millionaire.apk";

/** Start URL baked into the TWA: `?app=1` switches the site into installed-app mode. */
export const TWA_START_URL = "https://app.softmiliac.com/?app=1&source=twa";
