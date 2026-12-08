import { createFileRoute } from '@tanstack/react-router';
import { BodyEntryForm } from '@/pages/body/entry/BodyEntryForm';
import { getLatestBodyValues } from '@/pages/body/body.api';
import { translate } from '@/lib/i18n/getLocale';

export const Route = createFileRoute('/_authenticated/body_/add')({
  loader: () => getLatestBodyValues(),
  component: RouteComponent,
  head: () => ({ meta: [{ title: translate({ en: 'Add measurements', pl: 'Dodaj pomiary' }) }] }),
  staticData: {
    layout: 'task',
    navbar: {
      backFallback: { to: '/body' },
      label: { en: 'Add measurements', pl: 'Dodaj pomiary' },
    },
  },
});

function RouteComponent() {
  return (
    <BodyEntryForm
      initial={{ measurements: {}, photos: [], weightKg: null }}
      previous={Route.useLoaderData()}
    />
  );
}
