import { ANDROID_CERT_SHA256, ANDROID_PACKAGE } from "@/content/android";

export const dynamic = "force-static";

/**
 * Digital Asset Links: proves the Android app (TWA) and this site belong together, so Chrome
 * opens the app full-screen without the URL bar.
 */
export function GET() {
  const body = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: ANDROID_PACKAGE,
        sha256_cert_fingerprints: [ANDROID_CERT_SHA256],
      },
    },
  ];
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
