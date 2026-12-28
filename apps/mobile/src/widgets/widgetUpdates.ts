import { matchQuery } from '@tanstack/react-query';
import {
  registerWidgetTaskHandler,
  requestWidgetUpdate,
  type WidgetTaskHandlerProps,
} from 'react-native-android-widget';
import { queryClient } from '../api/queryClient';
import { onSessionChange } from '../api/session';
import { calorieDashboardKey } from '../calories/dashboard.query';
import { drawWidget, WIDGET_NAMES } from './CalorieWidgets';
import { loadWidgetState, savedWidgetState } from './widgetDay';

/** Android starts this without the app's screens: every 30 minutes, and when a widget is added. */
async function handleWidgetTask({
  renderWidget,
  widgetAction,
  widgetInfo,
}: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED') return;
  const draw = (state: ReturnType<typeof savedWidgetState>) =>
    renderWidget(drawWidget(widgetInfo.widgetName, state, widgetInfo));

  // Something to look at while the server answers.
  draw(savedWidgetState());
  if (widgetAction === 'WIDGET_RESIZED' || widgetInfo.widgetName === 'AddFood') return;
  draw(await loadWidgetState());
}

function drawAll() {
  const state = savedWidgetState();
  for (const widgetName of WIDGET_NAMES) {
    requestWidgetUpdate({
      renderWidget: (info) => drawWidget(widgetName, state, info),
      widgetName,
    }).catch(() => undefined);
  }
}

const REDRAW_DELAY_MS = 400;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Several quick changes, e.g. deleting products one by one, draw the widgets once. */
function drawAllSoon() {
  clearTimeout(timer);
  timer = setTimeout(drawAll, REDRAW_DELAY_MS);
}

/** Keeps the home screen the same as the diary: each change of a food log redraws the widgets. */
export function setUpWidgets() {
  registerWidgetTaskHandler(handleWidgetTask);
  onSessionChange(drawAllSoon);
  queryClient.getQueryCache().subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'success') return;
    if (matchQuery({ queryKey: calorieDashboardKey }, event.query)) drawAllSoon();
  });
}
