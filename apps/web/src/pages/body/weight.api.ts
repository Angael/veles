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

export const getBodyChartRange = createServerFn({ method: 'GET' })
  .middleware([logMiddleware('getBodyChartRange')])
  .handler(() => {
    const cookieRange = getCookie(BODY_CHART_RANGE_COOKIE);

    return BODY_CHART_RANGES.find((range) => range === cookieRange) ?? DEFAULT_BODY_CHART_RANGE;
  });

export const saveWeights = createServerFn({ method: 'POST' })
  .middleware([logMiddleware('saveWeights')])
  .validator(arkTypeValidator(saveWeightsInputType))
  .handler(async ({ data }) => {
    const session = await requireSession();
    await saveWeightsRecord(session.user.id, data);
  });
