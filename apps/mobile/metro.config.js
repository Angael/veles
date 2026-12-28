const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const webSource = path.resolve(__dirname, '../web/src') + path.sep;
/** @param {string} name */
const shim = (name) => path.resolve(__dirname, 'src/shims', name);

/**
 * The app reuses pure logic files of the web app through `@/`. These modules get small replacements:
 * the web versions need a browser or a server, or load far more code than the phone needs.
 */
/** @type {Record<string, string>} */
const shims = {
  '@/lib/dateOnly': shim('dateOnly.ts'),
  '@/lib/i18n/getLocale': shim('getLocale.ts'),
  arktype: shim('blocked.ts'),
  'date-fns': shim('dateFns.ts'),
  // Two copies of React break hooks, so shared web hooks use the app's copy.
  react: require.resolve('react'),
};

/** @type {NonNullable<NonNullable<import('expo/metro-config').MetroConfig['resolver']>['resolveRequest']>} */
const resolveRequest = (context, moduleName, platform) => {
  const filePath = context.originModulePath.startsWith(webSource) ? shims[moduleName] : undefined;
  if (filePath) {
    return { filePath, type: 'sourceFile' };
  }
  return context.resolveRequest(context, moduleName, platform);
};

config.resolver.resolveRequest = resolveRequest;

module.exports = config;
