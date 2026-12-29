import { FlexWidget } from 'react-native-android-widget';
import { formatWhole, t } from '../i18n';
import { colors } from '../theme';
import { ActionButtons, ActionsWidget } from './ActionsWidget';
import {
  type DayProps,
  type FullDayProps,
  MiniWidget,
  RingWidget,
  type SizeProps,
  SmallWidget,
} from './NarrowWidgets';
import { ExtraColumns, MacroColumns } from './Nutrients';
import { ScanWidget } from './ScanWidget';
import type { WidgetDay, WidgetState } from './widgetDay';
import { Bar, describeDay, Frame, Label, leftColor, leftText } from './widgetParts';

type EnergyProps = { barHeight: number; day: WidgetDay; size: number; width: number };

/** Eaten kcal, what is left, and the goal bar. */
function Energy({ barHeight, day: { goal, totals }, size, width }: EnergyProps) {
  return (
    <FlexWidget style={{ flexGap: 5, width }}>
      <FlexWidget style={{ alignItems: 'flex-end', flexDirection: 'row', width }}>
        <Label color={colors.textStrong} size={size} weight='SemiBold'>
          {formatWhole(totals.kcal)}
        </Label>
        <Label color={colors.mutedStrong} size={13} style={{ paddingBottom: Math.round(size / 8) }}>
          {goal ? ` / ${formatWhole(goal.kcal)} kcal` : ' kcal'}
        </Label>
        <FlexWidget style={{ flex: 1 }} />
        {goal ? (
          <Label
            color={leftColor(totals.kcal, goal.kcal)}
            size={13}
            style={{ paddingBottom: Math.round(size / 8) }}
            weight='Medium'
          >
            {leftText(totals.kcal, goal.kcal)}
          </Label>
        ) : null}
      </FlexWidget>
      {goal ? (
        <Bar
          color={colors.accent}
          goal={goal.kcal}
          height={barHeight}
          value={totals.kcal}
          width={width}
        />
      ) : null}
    </FlexWidget>
  );
}

/** Wide: kcal, macros with goals, then buttons to add food, and the other nutrients. */
function DayWidget({ day, extras = false, height, width }: FullDayProps) {
  const padding = 16;
  const inner = width - padding * 2;
  const showExtras = extras && height >= 180;
  const buttons = height >= (showExtras ? 232 : 165);
  // Space left when everything is shown makes the parts larger, not the edges.
  const spare = buttons ? height - (showExtras ? 232 : 165) : 0;
  const gap = buttons ? Math.min(20, 10 + Math.floor(spare / 10)) : 9;

  return (
    <Frame
      label={describeDay(day, showExtras)}
      padding={padding}
      style={{ flexGap: gap, justifyContent: 'center' }}
    >
      <Energy barHeight={9} day={day} size={buttons && inner >= 235 ? 30 : 24} width={inner} />
      <MacroColumns day={day} showLabels width={inner} />
      {showExtras ? <ExtraColumns day={day} width={inner} /> : null}
      {buttons ? (
        <ActionButtons height={Math.min(60, 36 + Math.floor(spare / 3))} width={inner} />
      ) : null}
    </Frame>
  );
}

/** One row high: kcal above, macros below. */
function StripWidget({ day, height, width }: DayProps) {
  const padding = 12;
  const inner = width - padding * 2 - 4;
  return (
    <Frame
      label={describeDay(day)}
      padding={padding}
      style={{ alignItems: 'center', flexGap: 6, justifyContent: 'center' }}
    >
      <Energy barHeight={6} day={day} size={19} width={inner} />
      {height >= 68 ? (
        <MacroColumns day={{ ...day, goal: null }} showLabels={false} width={inner} />
      ) : null}
    </Frame>
  );
}

type MessageProps = { status: 'noData' | 'signedOut'; width: number };

function MessageWidget({ status, width }: MessageProps) {
  const text =
    status === 'signedOut'
      ? t({ en: 'Tap to sign in', pl: 'Dotknij, aby się zalogować' })
      : t({ en: 'Tap to load today', pl: 'Dotknij, aby wczytać dzień' });
  return (
    <Frame
      label={`Veles, ${text}`}
      padding={12}
      style={{ alignItems: 'center', flexGap: 4, justifyContent: 'center' }}
    >
      <Label color={colors.textStrong} size={17} weight='SemiBold'>
        Veles
      </Label>
      {width < 150 ? null : <Label size={12}>{text}</Label>}
    </Frame>
  );
}

/** Names as in `app.json`. An added widget keeps its name for life, so do not rename them. */
export const WIDGET_NAMES = [
  'CaloriesRing',
  'CaloriesScan',
  'CaloriesDay',
  'CaloriesDetails',
  'CaloriesStrip',
  'AddFood',
] as const;
export type WidgetName = (typeof WIDGET_NAMES)[number];

/** The launcher can give a widget any size, so the size decides the layout before its kind does. */
function dayLayout(name: string, { height, width }: SizeProps) {
  if (name === 'CaloriesScan') return ScanWidget;
  const isRing = name === 'CaloriesRing';
  if (width < 100) return MiniWidget;
  if (width < 210) {
    // A square of two cells still has room for a ring with its texts.
    const ringFits = isRing && Math.min(height, width) >= 108;
    return height < 140 && !ringFits ? SmallWidget : RingWidget;
  }
  if (height < 130) return StripWidget;
  return isRing ? RingWidget : DayWidget;
}

export function drawWidget(name: string, state: WidgetState, { height, width }: SizeProps) {
  // Fractions of a point would leave thin gaps between the parts.
  const size = { height: Math.floor(height), width: Math.floor(width) };
  if (name === 'AddFood') return <ActionsWidget {...size} />;
  if (state.status !== 'ready') return <MessageWidget status={state.status} width={size.width} />;
  const Widget = dayLayout(name, size);
  return <Widget day={state.day} extras={name === 'CaloriesDetails'} {...size} />;
}
