#!/usr/bin/env bash
# Installs a release build (minified, like the phone gets) on a running emulator, with the local
# server and the development session. Run it before `build-apk.sh`: R8 can break code that works in a
# debug build. The APK is only for the emulator.
# Usage: scripts/test-release.sh [emulator serial]
set -euo pipefail
cd "$(dirname "$0")/.."
DEVICE=${1:-emulator-5554}
CONFIG=src/api/config.ts
MANIFEST=android/app/src/main/AndroidManifest.xml
KEEP=$(mktemp -d)
cp "$CONFIG" "$KEEP/config.ts"
cp "$MANIFEST" "$KEEP/manifest.xml"
trap 'cp "$KEEP/config.ts" "$CONFIG"; cp "$KEEP/manifest.xml" "$MANIFEST"' EXIT

# A release build has no development session and refuses plain HTTP; allow both for this one build.
sed -i 's/= __DEV__ ? process.env.EXPO_PUBLIC_DEV_COOKIE : undefined/= process.env.EXPO_PUBLIC_DEV_COOKIE/' "$CONFIG"
sed -i 's/<application /<application android:usesCleartextTraffic="true" /' "$MANIFEST"
EXPO_PUBLIC_DEV_COOKIE="$(node --env-file=../../.env ../../packages/db/scripts/dev-session.ts)"
export EXPO_PUBLIC_DEV_COOKIE EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
export ANDROID_HOME=${ANDROID_HOME:-$HOME/Android/Sdk}
(cd android && nice -n 10 ./gradlew assembleRelease -PreactNativeArchitectures=x86_64 --max-workers=6 -q)
adb -s "$DEVICE" install -r android/app/build/outputs/apk/release/app-release.apk
