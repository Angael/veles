import type { Decorator, Preview } from '@storybook/tanstack-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { themes } from 'storybook/theming';
import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { DEFAULT_LOCALE, isLocale, type Locale, LOCALE_NAMES, LOCALES } from '@/lib/i18n/locale';
import '@/styles/global.css';
import { storyUser } from './fixtures';
import './preview.css';

/** Supplies what the app's root route gives every component: queries and the active locale. */
function AppProviders({ children, locale }: { children: ReactNode; locale: Locale }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider locale={locale}>{children}</I18nProvider>
    </QueryClientProvider>
  );
}

const withAppProviders: Decorator = (Story, { globals }) => {
  const locale = isLocale(globals.locale) ? globals.locale : DEFAULT_LOCALE;
  // `getLocale()` reads the document language outside React.
  document.documentElement.lang = locale;

  return (
    <AppProviders locale={locale}>
      <Story />
    </AppProviders>
  );
};

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [withAppProviders],
  globalTypes: {
    locale: {
      description: 'App language',
      toolbar: {
        dynamicTitle: true,
        icon: 'globe',
        items: LOCALES.map((value) => ({ title: LOCALE_NAMES[value], value })),
      },
    },
  },
  initialGlobals: { locale: DEFAULT_LOCALE },
  parameters: {
    backgrounds: { disabled: true },
    controls: { expanded: true },
    docs: { theme: themes.dark },
    options: {
      storySort: {
        order: [
          'Theme',
          'Containers',
          'Actions',
          'Inputs',
          'Feedback',
          'Navigation',
          'Nutrition',
          'Camera',
          'Lab',
        ],
      },
    },
    tanstack: { router: { context: { user: storyUser } } },
    viewport: {
      options: {
        galaxyS21Plus: {
          name: 'Galaxy S21+',
          styles: { height: '854px', width: '384px' },
          type: 'mobile',
        },
        galaxyS20Fe: {
          name: 'Galaxy S20 FE',
          styles: { height: '914px', width: '412px' },
          type: 'mobile',
        },
        tablet: { name: 'Tablet', styles: { height: '1100px', width: '900px' }, type: 'tablet' },
        laptop: { name: 'Laptop', styles: { height: '800px', width: '1100px' }, type: 'desktop' },
      },
    },
  },
};

export default preview;
