declare module '*.png' {
  import type { ImageSourcePropType } from 'react-native';

  const source: ImageSourcePropType;
  export default source;
}

/** Only types of web components are used here; the styles never load in the app. */
declare module '*.module.css' {
  const classes: Record<string, string>;
  export default classes;
}
