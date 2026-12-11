import { arkTypeValidator } from '@tanstack/arktype-adapter';
import { createServerFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';
import { saveWeightsRecord } from './weight.server';
import { saveWeightsInputType } from './weight.validation';
import { requireSession } from '@/server/getSession.server';
import { logMiddleware } from '@/server/middleware/logMiddleware';
import {
  BODY_CHART_RANGE_COOKIE,
  BODY_CHART_RANGES,
  DEFAULT_BODY_CHART_RANGE,
} from './chart/chartCalculations';
import { BODY_CHART_VIEW_COOKIE, BODY_CHART_VIEWS } from './chart/bodyMetrics';

/** The chart range and view the user picked last, so the first render already matches. */
export const getBodyChartSettings = createServerFn({ method: 'GET' })
  .middleware([logMiddleware('getBodyChartSettings')])
  .handler(() => {
    const cookieRange = getCookie(BODY_CHART_RANGE_COOKIE);
    const cookieView = getCookie(BODY_CHART_VIEW_COOKIE);

    return {
      range: BODY_CHART_RANGES.find((range) => range === cookieRange) ?? DEFAULT_BODY_CHART_RANGE,
      view: BODY_CHART_VIEWS.find((view) => view === cookieView) ?? 'all',
    };
  });

export const saveWeights = createServerFn({ method: 'POST' })
  .middleware([logMiddleware('saveWeights')])
  .validator(arkTypeValidator(saveWeightsInputType))
  .handler(async ({ data }) => {
    const session = await requireSession();
    await saveWeightsRecord(session.user.id, data);
  });
