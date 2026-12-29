# Veles for Android

Native Expo app. Plan, rules, and decisions: https://github.com/Angael/veles/issues/367

Run these commands in `apps/mobile` on an up-to-date `main`. Log in once with `npx eas-cli@28.5.0 login`.

| Change                                                  | Command                                                                                                                 |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Screens, logic, images                                  | `npx eas-cli@28.5.0 update --channel production --environment production --platform android --message "<what changed>"` |
| Native library, permission, Expo version, or `app.json` | Raise `version` in `app.json`, merge, then `scripts/release.sh "<what changed>"`                                        |

Both kinds reach the phone without the owner:

- **Code update (Expo).** The app looks for it at each start, and once an hour when it comes to the front. It runs after the next start.
- **New APK (GitHub release `android-v<version>`).** The app downloads it on Wi-Fi and installs it when it goes to the background, but not during a rest or with an open form (`src/updates`, `modules/app-installer`). The phone must allow Veles to install apps; the More tab asks for it.
- An update reaches only APKs with the same `version`. If native code changed and `version` did not, an update can crash the installed app.
- `scripts/release.sh` builds on this PC. Expo cloud builds are the last resort: the free plan has 15 per month.
- Expo stores the signing key. Never commit `credentials.json` or a `.jks` file.

## Code

- `src/api`: sign-in, `callApi()`, and data saved on the phone for a fast start.
- `src/<feature>`: screens of one feature. `src/ui`: shared controls.
- `modules/google-sign-in`: Kotlin code for the Android account picker. A browser sign-in does not work when the Veles website is installed on the phone: the website opens the link and has no matching cookie.
- `callApi()` calls a web server function by name through `/api/app/<name>`. Add the function to `apps/web/src/pages/mobile-app/appFunctions.ts` first and deploy the web app before the mobile update.
- `@/` points to `apps/web/src`. Import types freely. Import code only from small pure files; React, `date-fns`, and `arktype` do not belong in the app bundle.
- `src/widgets`: home screen widgets, drawn with `react-native-android-widget`. Their names in `app.json` must not change: a placed widget keeps its name. A calorie change in the app redraws them, and Android asks for new data about every 30 minutes.
- `src/ui/Pager.tsx`: pages that follow the finger, for calendars.
- A user can resize every widget to any size, also one cell. `dayLayout()` picks the layout from the size; check all sizes on the widget page below.
- `veles://` links open screens directly, for example from a widget. See `linking` in `src/navigation/RootNavigator.tsx`.
- Confirm with `confirm()` and show menus with `Menu`, not with system dialogs.
- Hermes asks Android's Java code for each `localeCompare` and `normalize`, which is very slow in loops. `src/fastText.ts` replaces them. Create `Intl` formatters once and reuse them (`src/i18n.ts`).
- The JavaScript engine (Hermes) misses some new functions, such as `Array.prototype.toSorted` and `Intl.PluralRules`. See `src/polyfills.ts`.
- To use a local server, start Expo with `EXPO_PUBLIC_API_URL=http://<PC address>:3000`.

## Run the app in an emulator

An emulator is an Android phone inside the PC. Use it instead of cloud builds; it needs the Android SDK, JDK 17, and `pnpm dev` with the development database.

```sh
pnpm dev                               # in the repository root
apps/mobile/scripts/emulator.sh        # emulator, app, live reload, signed in as the development user
```

- JavaScript changes show at once. After a native change (library, Kotlin, `app.json`) run it with `REBUILD=1`.
- A second checkout can run its own emulator: `scripts/emulator.sh veles2 8082 5556`. One emulator uses about 4 GB of memory; stop it with `adb -s emulator-5556 emu kill`.
- Before a new APK for the phone, run `scripts/test-release.sh` and open the changed screens. A release build removes unused code, so it can fail where a debug build works.
- To test an app update, build two versions with `EXPO_PUBLIC_RELEASE_URL=http://10.0.2.2:<port>/latest.json scripts/test-release.sh` and serve the newer APK with a small copy of GitHub's answer (`tag_name`, `assets[].browser_download_url`).
- Screenshot: `adb exec-out screencap -p > shot.png`. Texts and positions on the screen: `adb shell uiautomator dump`.
- The emulator is slow and draws without a graphics card. Judge speed and gestures on the phone.

## Look at the widgets in a browser

All widgets on one page, in a desktop browser, with small stand-ins for the native parts (`preview`). For the app itself, use the emulator.

```sh
EXPO_OVERRIDE_METRO_CONFIG=preview/metro.config.js npx expo start --port 8099
```

- Page: `/apps/mobile/preview/widgets.bundle?platform=web&dev=true`. Load the bundle in an empty HTML page with a `<div id="root">`.
- `assets/widget-*.png` are pictures of that widget page; the Android widget list shows them.
