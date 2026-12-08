import { createFileRoute, redirect } from '@tanstack/react-router';
import { BodyDayPage, useBodyDayLabel } from '@/pages/body/entry/BodyDayPage';
import { getBodyDay } from '@/pages/body/body.api';
import { translate } from '@/lib/i18n/getLocale';

export const Route = createFileRoute('/_authenticated/body_/$date')({
  loader: async ({ params }) => {
    const day = await getBodyDay({ data: { date: params.date } });

    if (!day) {
      // A deleted day, e.g. reached with Back; the overview is the closest useful place.
      // oxlint-disable-next-line typescript/only-throw-error -- Router control flow intentionally throws this object.
      throw redirect({ replace: true, to: '/body' });
    }

    return day;
  },
  component: RouteComponent,
  head: () => ({ meta: [{ title: translate({ en: 'Body measurements', pl: 'Pomiary' }) }] }),
  staticData: {
    navbar: { backFallback: { to: '/body' }, label: useBodyDayLabel },
  },
});

function RouteComponent() {
  return <BodyDayPage day={Route.useLoaderData()} />;
}
