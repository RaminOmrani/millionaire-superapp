# Android app (Trusted Web Activity)

Thin Android wrapper around https://app.softmiliac.com built on
[android-browser-helper](https://github.com/GoogleChrome/android-browser-helper).
There is no app code: `LauncherActivity` opens `https://app.softmiliac.com/?app=1&source=twa`
full-screen in the user's browser once Digital Asset Links verify, and falls back to a
WebView when no TWA-capable browser is installed.

| | |
|---|---|
| Package | `com.softmiliac.app` |
| Label | میلیونر |
| minSdk / targetSdk | 24 / 36 |
| Signing cert SHA-256 | `5E:38:DA:F4:C1:19:B0:24:BE:AD:62:AC:79:03:74:BD:55:E1:62:09:24:18:46:17:59:29:8B:D4:18:5C:6A:58` |
| Key alias | `millionaire` |

The site must serve `/.well-known/assetlinks.json` with that fingerprint, otherwise the app
shows a browser URL bar instead of running full-screen.

## Build

CI (`.github/workflows/android.yml`) builds on every push that touches `android/**`.
Locally (needs the Android SDK, JDK 17+ and Gradle 9.7.1):

```sh
cd android
gradle :app:assembleDebug
```

Without the signing secrets CI uploads `debug-apk-test-only`: it is signed with the throwaway debug key
under the same package name, so it shows a URL bar (the debug certificate is not in assetlinks.json) and
Android refuses to update it to the release APK. Testers must uninstall it before installing `millionaire.apk`.

## Signing

The keystore is a secret and never enters this repository (`*.jks`, `*.keystore` are ignored).
The release build is signed only when these environment variables are set; otherwise it stays unsigned:

- `ANDROID_KEYSTORE_FILE` — path to the PKCS12 keystore
- `ANDROID_KEYSTORE_PASSWORD` — store password (= key password)
- `ANDROID_KEY_ALIAS` — defaults to `millionaire`

On GitHub set the repository secrets `ANDROID_KEYSTORE_BASE64` (`base64 -w0 release.jks`) and
`ANDROID_KEYSTORE_PASSWORD`. With them, CI verifies the certificate fingerprint, uploads
`millionaire.apk`, and on `main` or a manual run replaces the `android-latest` release asset:
https://github.com/RaminOmrani/millionaire-superapp/releases/download/android-latest/millionaire.apk

## Icons

Launcher icons (legacy, round, adaptive foreground and themed monochrome) and the splash image
are rendered from `public/brand/millionaire/mark.svg` with sharp; adaptive background is `#18181d`.
