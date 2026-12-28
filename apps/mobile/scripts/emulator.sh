#!/usr/bin/env bash
# Runs the app from this checkout in a local Android emulator, with live reload.
#   scripts/emulator.sh [avd] [metro port] [emulator port]
# Several checkouts can run at once: give each its own three values.
# First start the web app (`pnpm dev`) in one checkout; the emulator calls it on port 3000.
set -euo pipefail
cd "$(dirname "$0")/.."
AVD=${1:-veles} METRO=${2:-8081} PORT=${3:-5554}
DEVICE="emulator-$PORT" APP=me.widacki.veles
APK=android/app/build/outputs/apk/debug/app-debug.apk
export ADB_LIBUSB=0
adb() { command adb -s "$DEVICE" "$@"; }

if ! command adb devices | grep -q "^$DEVICE"; then
  setsid nohup emulator -avd "$AVD" -port "$PORT" -no-window -no-audio -no-boot-anim -no-snapshot \
    -gpu "${EMULATOR_GPU:-swiftshader_indirect}" -memory 3072 -cores 4 -change-locale pl-PL \
    -camera-back virtualscene -camera-front emulated > "/tmp/veles-$AVD.log" 2>&1 < /dev/null &
fi
adb wait-for-device
until [ "$(adb shell getprop sys.boot_completed 2> /dev/null | tr -d '\r')" = 1 ]; do sleep 1; done

# Only native changes need a new APK: a library, Kotlin code, or app.json.
if [ ! -f "$APK" ] || [ -n "${REBUILD:-}" ]; then
  CI=1 npx expo prebuild --platform android --no-install
  (cd android && nice -n 10 ./gradlew assembleDebug -PreactNativeArchitectures=x86_64 -q)
fi
adb install -r "$APK" > /dev/null
adb reverse "tcp:$METRO" "tcp:$METRO" > /dev/null
adb shell am force-stop "$APP"
adb shell "run-as $APP sh -c 'mkdir -p shared_prefs && cat > shared_prefs/${APP}_preferences.xml'" << XML
<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map><string name="debug_http_host">localhost:$METRO</string></map>
XML
adb shell pm grant "$APP" android.permission.CAMERA
adb shell pm grant "$APP" android.permission.POST_NOTIFICATIONS

echo "Open the app: adb -s $DEVICE shell am start -n $APP/.MainActivity"
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000 EXPO_PUBLIC_DEV_COOKIE="$(node --env-file=../../.env ../../packages/db/scripts/dev-session.ts)" \
  exec npx expo start --port "$METRO"
