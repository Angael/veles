import { type } from 'arktype';
import { createFileRoute } from '@tanstack/react-router';
import { BodyPhotosPage } from '@/pages/body/photos/BodyPhotosPage';
import { getBodyPhotos } from '@/pages/body/body.api';
import { dateOnlyType } from '@/lib/dateOnly';
import { translate } from '@/lib/i18n/getLocale';

export const Route = createFileRoute('/_authenticated/body_/photos')({
  validateSearch: type({ 'date?': dateOnlyType }),
  loader: () => getBodyPhotos(),
  component: RouteComponent,
  head: () => ({
    meta: [{ title: translate({ en: 'Progress photos', pl: 'Zdjęcia postępów' }) }],
  }),
  staticData: {
    layout: 'task',
    navbar: {
      backFallback: { to: '/body' },
      label: { en: 'Progress photos', pl: 'Zdjęcia postępów' },
    },
  },
});

function RouteComponent() {
  const { date } = Route.useSearch();

  return <BodyPhotosPage data={Route.useLoaderData()} initialDate={date} key={date} />;
}
