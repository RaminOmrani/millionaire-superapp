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
# Keep curl's exit status: a transfer cut off midway (exit 18) or a timeout (exit 28) still reports HTTP 200.
# -R keeps the release asset's Last-Modified as the file time (shown as «به‌روزرسانی» on /install).
rc=0
code="$(curl -fsSL -R --connect-timeout 20 --max-time 600 --retry 3 --retry-delay 5 \
  -o "$tmp" -w '%{http_code}' "$URL")" || rc=$?

if [ "$code" = "404" ]; then
  echo "ℹ فایل APK هنوز در GitHub Release منتشر نشده (android-latest). اول workflow اندروید را اجرا کنید."
  echo "ℹ The APK release (android-latest) does not exist yet — run the Android workflow first. Nothing changed."
  exit 0
fi
if [ "$rc" -ne 0 ] || [ "$code" != "200" ]; then
  echo "✗ download failed (HTTP ${code:-000}, curl exit $rc) — the site keeps serving the previous APK, if any." >&2
  exit 1
fi

size="$(wc -c <"$tmp" | tr -d ' ')"
magic="$(head -c 2 "$tmp")"
if [ "$magic" != "PK" ] || [ "$size" -le "$MIN_BYTES" ]; then
  echo "✗ downloaded file is not a valid APK (magic='$magic', ${size} bytes) — not installed." >&2
  exit 1
fi

# Structural check: a truncated zip has no central directory, so this fails even when the first bytes look right.
if command -v python3 >/dev/null 2>&1; then
  if ! python3 -I -c 'import sys, zipfile; sys.exit(1 if zipfile.ZipFile(sys.argv[1]).testzip() else 0)' "$tmp" 2>/dev/null; then
    echo "✗ downloaded APK is a broken zip (incomplete download?) — not installed." >&2
    exit 1
  fi
elif command -v unzip >/dev/null 2>&1; then
  if ! unzip -tq "$tmp" >/dev/null 2>&1; then
    echo "✗ downloaded APK is a broken zip (incomplete download?) — not installed." >&2
    exit 1
  fi
else
  echo "✗ neither python3 nor unzip is installed, so the APK cannot be checked — not installed." >&2
  exit 1
fi

# Same file as the one already served? Then leave it (and its date) alone.
new_sum="$(sha256sum "$tmp" | cut -d' ' -f1)"
cur_sum="$($COMPOSE exec -T app sh -c "sha256sum $DEST 2>/dev/null | cut -d' ' -f1" || true)"
if [ -n "$cur_sum" ] && [ "$cur_sum" = "$new_sum" ]; then
  echo "✓ APK already up to date: $DEST"
  exit 0
fi

# The image runs as nextjs:nodejs (uid/gid 1001, see Dockerfile); create the folder as root once.
$COMPOSE exec -T -u root app sh -c "mkdir -p $DEST_DIR && chown nextjs:nodejs $DEST_DIR"
# Copy next to the target first, then rename: a download in progress never sees a half-written file.
$COMPOSE cp "$tmp" "app:$DEST.new"
$COMPOSE exec -T -u root app sh -c "chown nextjs:nodejs $DEST.new && chmod 644 $DEST.new && mv -f $DEST.new $DEST"

echo "✓ APK installed: $DEST ($(awk -v b="$size" 'BEGIN{printf "%.1f MB", b/1048576}'))"
