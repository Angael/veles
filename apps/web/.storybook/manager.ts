import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'Veles',
    colorPrimary: '#2563eb',
    colorSecondary: '#2563eb',
    appBg: '#0a0f1f',
    appContentBg: '#060816',
    appPreviewBg: '#060816',
    barBg: '#0a0f1f',
  }),
});
