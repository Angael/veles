import { createFileRoute } from '@tanstack/react-router';
import { type } from 'arktype';
import { BodyPage } from '@/pages/body/BodyPage';
import { BodyPageActions } from '@/pages/body/BodyPageActions';
import { getBodyOverview } from '@/pages/body/body.api';
import { getBodyChartRange } from '@/pages/body/weight.api';

export const Route = createFileRoute('/_authenticated/body')({
  validateSearch: type({ 'log?': "'new'" }),
  loader: async () => {
    const [overview, initialChartRange] = await Promise.all([
      getBodyOverview(),
      getBodyChartRange(),
    ]);

    return { initialChartRange, overview };
  },
  component: RouteComponent,
  staticData: { navbar: { Actions: BodyPageActions, label: { en: 'Body', pl: 'Miary' } } },
});

function RouteComponent() {
  const { initialChartRange, overview } = Route.useLoaderData();
  const { log } = Route.useSearch();

  return (
    <BodyPage initialChartRange={initialChartRange} logOpen={log === 'new'} overview={overview} />
  );
}
