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
