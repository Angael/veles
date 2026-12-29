const path = require('node:path');
const config = require('../metro.config.js');

const stub = (/** @type {string} */ name) => path.resolve(__dirname, 'stubs', name);

/** Native parts that a browser does not have. */
/** @type {Record<string, string | undefined>} */
const stubs = {
  './authClient': stub('authClient.ts'),
  './ui/openKeyboardAfterStart': stub('openKeyboardAfterStart.ts'),
  './googleSignIn': stub('googleSignIn.ts'),
  './api/jsonFile': stub('jsonFile.ts'),
  './jsonFile': stub('jsonFile.ts'),
  './nativeCrypto': stub('nativeCrypto.ts'),
  '../api/jsonFile': stub('jsonFile.ts'),
  '@react-native-community/datetimepicker': stub('datetimepicker.ts'),
  'expo-updates': stub('updates.ts'),
  'react-native': 'react-native-web',
  'react-native-android-widget': stub('androidWidget.tsx'),
};

const appResolve = config.resolver.resolveRequest;

/** @type {NonNullable<typeof appResolve>} */
const resolveRequest = (context, moduleName, platform) => {
  const target = stubs[moduleName];
  if (target !== undefined && path.isAbsolute(target))
    return { filePath: target, type: 'sourceFile' };
  return appResolve(context, target ?? moduleName, platform);
};

module.exports = { ...config, resolver: { ...config.resolver, resolveRequest } };
