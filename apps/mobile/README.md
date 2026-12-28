# Veles for Android

Native Expo app. Plan, rules, and decisions: https://github.com/Angael/veles/issues/367

Run these commands in `apps/mobile`. Log in once with `npx eas-cli@28.5.0 login`.

| Change                                                  | Command                                                                                                                 |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Screens, logic, images                                  | `npx eas-cli@28.5.0 update --channel production --environment production --platform android --message "<what changed>"` |
| Native library, permission, Expo version, or `app.json` | Raise `version` in `app.json`, then `npx eas-cli@28.5.0 build --platform android --profile production`                  |

- An update reaches only APKs with the same `version`. If native code changed and `version` did not, an update can crash the installed app.
- Phones download an update on one start and use it on the next one.
- The free plan has 15 Android builds per month. Prefer updates.
- Expo stores the signing key. Never commit `credentials.json` or a `.jks` file.

## Code

- `src/api`: sign-in, `callApi()`, and data saved on the phone for a fast start.
- `src/<feature>`: screens of one feature. `src/ui`: shared controls.
- `modules/google-sign-in`: Kotlin code for the Android account picker. A browser sign-in does not work when the Veles website is installed on the phone: the website opens the link and has no matching cookie.
- `callApi()` calls a web server function by name through `/api/app/<name>`. Add the function to `apps/web/src/pages/mobile-app/appFunctions.ts` first and deploy the web app before the mobile update.
- `@/` points to `apps/web/src`. Import types freely. Import code only from small pure files; React, `date-fns`, and `arktype` do not belong in the app bundle.
- The JavaScript engine (Hermes) misses some new functions, such as `Array.prototype.toSorted` and `Intl.PluralRules`. See `src/polyfills.ts`.
- To use a local server, start Expo with `EXPO_PUBLIC_API_URL=http://<PC address>:3000`.
