const fs = require('node:fs');
const path = require('node:path');
const { AndroidConfig, withAndroidStyles, withDangerousMod } = require('expo/config-plugins');

const BACKGROUND = `<?xml version="1.0" encoding="utf-8"?>
<inset xmlns:android="http://schemas.android.com/apk/res/android" android:inset="16dp">
  <shape android:shape="rectangle">
    <corners android:radius="24dp" />
    <solid android:color="#11161c" />
    <stroke android:width="1dp" android:color="#2b3440" />
  </shape>
</inset>
`;

/** @type {[style: { name: string; parent: string }, name: string, value: string][]} */
const STYLES = [
  [
    AndroidConfig.Styles.getAppThemeGroup(),
    'android:datePickerDialogTheme',
    '@style/VelesCalendar',
  ],
  [calendar(), 'android:colorAccent', '#7dd3fc'],
  [calendar(), 'android:windowBackground', '@drawable/veles_calendar'],
  [calendar(), 'android:datePickerStyle', '@style/VelesCalendarPicker'],
  [picker(), 'android:headerBackground', '#00000000'],
];

function calendar() {
  return { name: 'VelesCalendar', parent: 'android:Theme.Material.Dialog.Alert' };
}

function picker() {
  return { name: 'VelesCalendarPicker', parent: 'android:Widget.Material.DatePicker' };
}

/** Gives the system calendar dialog the colors and round corners of the app. */
/** @type {import('expo/config-plugins').ConfigPlugin} */
module.exports = (config) => {
  const styled = withAndroidStyles(config, (mod) => {
    for (const [parent, name, value] of STYLES) {
      mod.modResults = AndroidConfig.Styles.assignStylesValue(mod.modResults, {
        add: true,
        name,
        parent,
        value,
      });
    }
    return mod;
  });
  return withDangerousMod(styled, [
    'android',
    (mod) => {
      const folder = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res/drawable');
      fs.mkdirSync(folder, { recursive: true });
      fs.writeFileSync(path.join(folder, 'veles_calendar.xml'), BACKGROUND);
      return mod;
    },
  ]);
};
