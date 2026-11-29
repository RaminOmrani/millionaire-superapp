#!/usr/bin/env bash
# Pull the signed Android APK that CI published (GitHub Release "android-latest") into the app's data
# volume, so the site serves it itself at /download/android (GitHub downloads are unreliable in Iran).
#   bash deploy/fetch-apk.sh            (run on the VPS from anywhere; update.sh calls it after the health check)
set -euo pipefail
cd "$(dirname "$0")/.."

URL="https://github.com/RaminOmrani/millionaire-superapp/releases/download/android-latest/millionaire.apk"
COMPOSE="docker compose -f docker-compose.external-proxy.yml"
DEST_DIR="/app/data/downloads"
DEST="$DEST_DIR/millionaire.apk"
MIN_BYTES=102400   # a real APK is far larger than 100 KB

tmp="$(mktemp -t millionaire-apk.XXXXXX)"
trap 'rm -f "$tmp"' EXIT

echo "→ downloading $URL"
code="$(curl -fsSL --connect-timeout 20 --max-time 600 --retry 3 --retry-delay 5 \
  -o "$tmp" -w '%{http_code}' "$URL" || true)"

if [ "$code" = "404" ]; then
  echo "ℹ فایل APK هنوز در GitHub Release منتشر نشده (android-latest). اول workflow اندروید را اجرا کنید."
  echo "ℹ The APK release (android-latest) does not exist yet — run the Android workflow first. Nothing changed."
  exit 0
fi
if [ "$code" != "200" ]; then
  echo "✗ download failed (HTTP ${code:-000}) — the site keeps serving the previous APK, if any." >&2
  exit 1
fi

size="$(wc -c <"$tmp" | tr -d ' ')"
magic="$(head -c 2 "$tmp")"
if [ "$magic" != "PK" ] || [ "$size" -le "$MIN_BYTES" ]; then
  echo "✗ downloaded file is not a valid APK (magic='$magic', ${size} bytes) — not installed." >&2
  exit 1
fi

# The image runs as nextjs:nodejs (uid/gid 1001, see Dockerfile); create the folder as root once.
$COMPOSE exec -T -u root app sh -c "mkdir -p $DEST_DIR && chown nextjs:nodejs $DEST_DIR"
# Copy next to the target first, then rename: a download in progress never sees a half-written file.
$COMPOSE cp "$tmp" "app:$DEST.new"
$COMPOSE exec -T -u root app sh -c "chown nextjs:nodejs $DEST.new && chmod 644 $DEST.new && mv -f $DEST.new $DEST"

echo "✓ APK installed: $DEST ($(awk -v b="$size" 'BEGIN{printf "%.1f MB", b/1048576}'))"
