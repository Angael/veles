import { createFileRoute, redirect } from '@tanstack/react-router';
import { BodyEntryForm } from '@/pages/body/entry/BodyEntryForm';
import { getBodyDay } from '@/pages/body/body.api';
import { translate } from '@/lib/i18n/getLocale';

export const Route = createFileRoute('/_authenticated/body_/$date_/edit')({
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
  head: () => ({ meta: [{ title: translate({ en: 'Edit measurements', pl: 'Edytuj pomiary' }) }] }),
  staticData: {
    layout: 'task',
    navbar: {
      backFallback: ({ params }) => ({ params: { date: params.date ?? '' }, to: '/body/$date' }),
      label: { en: 'Edit measurements', pl: 'Edytuj pomiary' },
    },
  },
});

function RouteComponent() {
  const day = Route.useLoaderData();

  return (
    <BodyEntryForm
      date={day.date}
      initial={day}
      key={day.date}
      previous={{ measurements: day.previousMeasurements, weightKg: day.previousWeightKg }}
    />
  );
}
