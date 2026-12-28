const fs = require('node:fs');
const path = require('node:path');
const { AndroidConfig, withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

/** Lucide icons, the same as in the app. */
const ICONS = {
  dumbbell: 'M7,6v12M17,6v12M4,9v6M20,9v6M7,12h10',
  scale:
    'M5,3h14a2,2 0,0 1,2 2v14a2,2 0,0 1,-2 2H5a2,2 0,0 1,-2 -2V5a2,2 0,0 1,2 -2M8,10a5,5 0,0 1,8 0M12,10l1.5,-2',
  scan: 'M3,7V5a2,2 0,0 1,2 -2h2M17,3h2a2,2 0,0 1,2 2v2M21,17v2a2,2 0,0 1,-2 2h-2M7,21H5a2,2 0,0 1,-2 -2v-2M8,7v10M12,7v10M17,7v10',
  search: 'M21,21l-4.34,-4.34M11,3a8,8 0,1 0,0 16a8,8 0,1 0,0 -16',
};

/** Shown when the user holds the app icon; the first one is nearest to the finger. */
const SHORTCUTS = [
  { en: 'Add food', icon: ICONS.search, id: 'add-food', link: 'food-search', pl: 'Dodaj jedzenie' },
  { en: 'Scan barcode', icon: ICONS.scan, id: 'scan-food', link: 'scan-food', pl: 'Skanuj kod' },
  { en: 'Workouts', icon: ICONS.dumbbell, id: 'workouts', link: 'workouts', pl: 'Treningi' },
  { en: 'Log weight', icon: ICONS.scale, id: 'weight', link: 'body-log', pl: 'Zapisz wagę' },
];

/** @param {string} name */
const resource = (name) => name.replaceAll('-', '_');

/** @param {string} data */
const iconXml = (data) => `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt">
  <item>
    <shape android:shape="oval"><size android:width="48dp" android:height="48dp" /><solid android:color="#06122c" /></shape>
  </item>
  <item android:bottom="12dp" android:left="12dp" android:right="12dp" android:top="12dp">
    <aapt:attr name="android:drawable">
      <vector android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
        <path android:pathData="${data}" android:strokeColor="#7dd3fc" android:strokeLineCap="round" android:strokeLineJoin="round" android:strokeWidth="1.9" />
      </vector>
    </aapt:attr>
  </item>
</layer-list>
`;

/** @param {'en' | 'pl'} language */
const stringsXml = (language) => `<?xml version="1.0" encoding="utf-8"?>
<resources>
${SHORTCUTS.map((item) => `  <string name="shortcut_${resource(item.id)}">${item[language]}</string>`).join('\n')}
</resources>
`;

/** @param {string} packageName */
const shortcutsXml = (packageName) => `<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
${SHORTCUTS.map(
  ({ id, link }) => `  <shortcut
    android:enabled="true"
    android:icon="@drawable/shortcut_${resource(id)}"
    android:shortcutId="${id}"
    android:shortcutShortLabel="@string/shortcut_${resource(id)}">
    <intent android:action="android.intent.action.VIEW" android:data="veles://${link}" android:targetClass="${packageName}.MainActivity" android:targetPackage="${packageName}" />
  </shortcut>`,
).join('\n')}
</shortcuts>
`;

/** Adds quick actions to the app icon. They open `veles://` links. */
/** @type {import('expo/config-plugins').ConfigPlugin} */
module.exports = (config) => {
  const withManifest = withAndroidManifest(config, (mod) => {
    /** @type {{ 'meta-data'?: { $: Record<string, string> }[] }} */
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(mod.modResults);
    const metaData = (activity['meta-data'] ?? []).filter(
      (item) => item.$['android:name'] !== 'android.app.shortcuts',
    );
    metaData.push({
      $: { 'android:name': 'android.app.shortcuts', 'android:resource': '@xml/shortcuts' },
    });
    activity['meta-data'] = metaData;
    return mod;
  });
  return withDangerousMod(withManifest, [
    'android',
    (mod) => {
      const packageName = mod.android?.package;
      if (!packageName) throw new Error('android.package is missing');
      const resources = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res');
      /** @type {[folder: string, file: string, content: string][]} */
      const files = [
        ['values', 'shortcuts.xml', stringsXml('en')],
        ['values-pl', 'shortcuts.xml', stringsXml('pl')],
        ['xml', 'shortcuts.xml', shortcutsXml(packageName)],
        ...SHORTCUTS.map(({ icon, id }) => /** @type {[string, string, string]} */ ([
          'drawable',
          `shortcut_${resource(id)}.xml`,
          iconXml(icon),
        ])),
      ];
      for (const [folder, file, content] of files) {
        fs.mkdirSync(path.join(resources, folder), { recursive: true });
        fs.writeFileSync(path.join(resources, folder, file), content);
      }
      return mod;
    },
  ]);
};
