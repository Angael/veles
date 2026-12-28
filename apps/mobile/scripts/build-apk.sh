#!/usr/bin/env bash
# Builds the APK for the phone on this PC, signed with the same key as every other Veles APK.
# Expo stores the key, so log in once with `npx eas-cli@28.5.0 login`. It uses no cloud build.
#   scripts/build-apk.sh [output file]
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./app.json').expo.version")
OUTPUT=$(realpath -m "${1:-$HOME/Android/veles-$VERSION.apk}")
# Fewer parallel steps, so the build does not fill the memory of the PC.
export GRADLE_OPTS="-Dorg.gradle.workers.max=6"
nice -n 10 npx eas-cli@28.5.0 build --platform android --profile production --local --non-interactive \
  --output "$OUTPUT"
echo "$OUTPUT"
