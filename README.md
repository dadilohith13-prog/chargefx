# CHARGE FX
Capacitor Android app: 12 charging animations, My Photo animation (3 layouts x 6 energy styles), real battery info via a native plugin.
## Build APK (cloud)
1. Create a GitHub repo, upload ALL files of this folder (keep `.github/workflows/apk.yml`).
2. Open Actions > Build APK > Run workflow.
3. Download `chargefx-apk` artifact, unzip, install `app-debug.apk` (allow unknown sources).
## Files
- `www/` index.html, style.css, script.js (the app UI)
- `native/BatteryPlugin.java` real battery API (copied into android/ by `scripts/prepare-android.sh`)
- `capacitor.config.json`, `package.json`
## Limits
Auto full-screen launch when charger is plugged in while the app is closed needs a foreground service + overlay permission (not yet included). Today: animation starts automatically while the app is open.
