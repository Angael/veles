import { createFileRoute } from '@tanstack/react-router';
import { type } from 'arktype';
import { BodyPage } from '@/pages/body/BodyPage';
import { BodyPageActions } from '@/pages/body/BodyPageActions';
import { getBodyOverview } from '@/pages/body/body.api';
import { getBodyChartSettings } from '@/pages/body/weight.api';

export const Route = createFileRoute('/_authenticated/body')({
  validateSearch: type({ 'log?': "'new'" }),
  loader: async () => {
    const [overview, chartSettings] = await Promise.all([
      getBodyOverview(),
      getBodyChartSettings(),
    ]);

    return { chartSettings, overview };
  },
  component: RouteComponent,
  staticData: { navbar: { Actions: BodyPageActions, label: { en: 'Body', pl: 'Miary' } } },
});

function RouteComponent() {
  const { chartSettings, overview } = Route.useLoaderData();
  const { log } = Route.useSearch();

  return <BodyPage chartSettings={chartSettings} logOpen={log === 'new'} overview={overview} />;
}
