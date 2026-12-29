#!/usr/bin/env bash
# Builds the APK and publishes it on GitHub. Installed apps find it there and update themselves.
# Run it on an up-to-date `main`, after `version` in app.json went up and `test-release.sh` was fine.
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./app.json').expo.version")
TAG="android-v$VERSION"
[ "$(git branch --show-current)" = main ] || { echo 'Switch to main first' >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo 'Commit or remove local changes first' >&2; exit 1; }
if gh release view "$TAG" > /dev/null 2>&1; then
  echo "$TAG exists already; raise version in app.json" >&2
  exit 1
fi
APK="$HOME/Android/veles-$VERSION.apk"
scripts/build-apk.sh "$APK"
gh release create "$TAG" "$APK" --target "$(git rev-parse HEAD)" --latest \
  --title "Veles $VERSION for Android" --notes "${1:-}"
