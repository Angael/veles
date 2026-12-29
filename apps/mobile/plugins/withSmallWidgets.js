const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

const MIN_SIZE = '<appwidget-provider android:minResizeWidth="40dp" android:minResizeHeight="40dp"';

/**
 * Lets the user shrink every widget to one cell; without it the first size is also the smallest.
 * `react-native-android-widget` has no option for this. Expo runs the last plugin first, so this one
 * must be above it in `app.json` to find the finished files.
 */
/** @type {import('expo/config-plugins').ConfigPlugin} */
module.exports = (config) =>
  withDangerousMod(config, [
    'android',
    (mod) => {
      const folder = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res/xml');
      const files = fs.readdirSync(folder).filter((name) => name.startsWith('widgetprovider_'));
      if (files.length === 0) throw new Error('withSmallWidgets found no widgets');
      for (const name of files) {
        const file = path.join(folder, name);
        const xml = fs.readFileSync(file, 'utf8');
        if (xml.includes('minResizeWidth')) continue;
        fs.writeFileSync(file, xml.replace('<appwidget-provider', MIN_SIZE));
      }
      return mod;
    },
  ]);
