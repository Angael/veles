import { FlexWidget, OverlapWidget, SvgWidget } from 'react-native-android-widget';
import { MACROS } from '../calories/macros';
import { formatWhole, t } from '../i18n';
import { colors } from '../theme';
import type { WidgetDay, WidgetState } from './widgetDay';
import {
  ActionButtons,
  Bar,
  describeDay,
  Frame,
  Label,
  leftText,
  MacroColumns,
} from './widgetParts';
import { ringSvg } from './widgetSvg';

type SizeProps = { height: number; width: number };
type DayProps = SizeProps & { day: WidgetDay };

/** Square: a ring with kcal, and the macros below when there is room. */
function RingWidget({ day, height, width }: DayProps) {
  const padding = 12;
  const inner = Math.min(width, height) - padding * 2;
  const showMacros = height - width > 6 || height > 190;
  const ring = Math.round(showMacros ? Math.min(inner, height - padding * 2 - 24) : inner);
  const { goal, totals } = day;
  const scale = ring / 140;

  return (
    <Frame
      label={describeDay(day)}
      padding={padding}
      style={{ alignItems: 'center', flexGap: 8, justifyContent: 'center' }}
    >
      <OverlapWidget style={{ height: ring, width: ring }}>
        <SvgWidget
          style={{ height: ring, width: ring }}
          svg={ringSvg(ring, Math.round(12 * scale), totals.kcal, goal?.kcal ?? 0)}
        />
        <FlexWidget
          style={{ alignItems: 'center', height: ring, justifyContent: 'center', width: ring }}
        >
          <Label color={colors.textStrong} size={Math.round(32 * scale)} weight='SemiBold'>
            {formatWhole(totals.kcal)}
          </Label>
          <Label color={colors.mutedStrong} size={Math.round(12 * scale)}>
            {goal ? `/ ${formatWhole(goal.kcal)} kcal` : 'kcal'}
          </Label>
          {goal ? (
            <Label
              color={totals.kcal > goal.kcal ? colors.dangerStrong : colors.accent}
              size={Math.round(12 * scale)}
              style={{ marginTop: 2 }}
              weight='Medium'
            >
              {leftText(totals.kcal, goal.kcal)}
            </Label>
          ) : null}
        </FlexWidget>
      </OverlapWidget>
      {showMacros ? (
        <FlexWidget style={{ flexDirection: 'row', flexGap: 10 }}>
          {MACROS.map(({ color, key, label }) => (
            <Label color={color} key={key} size={13} weight='SemiBold'>
              {`${label.charAt(0)} ${formatWhole(totals[key] ?? 0)}`}
            </Label>
          ))}
        </FlexWidget>
      ) : null}
    </Frame>
  );
}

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
            color={totals.kcal > goal.kcal ? colors.dangerStrong : colors.accent}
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

/** Wide: kcal, macros with goals, and buttons to add food. */
function DayWidget({ day, height, width }: DayProps) {
  const padding = 16;
  const inner = width - padding * 2;
  const buttons = height >= 165;

  return (
    <Frame
      label={describeDay(day)}
      padding={padding}
      style={{ flexGap: buttons ? 12 : 9, justifyContent: 'center' }}
    >
      <Energy barHeight={9} day={day} size={buttons ? 30 : 25} width={inner} />
      <MacroColumns day={day} showLabels width={inner} />
      {buttons ? <ActionButtons height={36} width={inner} /> : null}
    </Frame>
  );
}

/** One row high: kcal above, macros below. */
function StripWidget({ day, width }: DayProps) {
  const padding = 12;
  const inner = width - padding * 2 - 4;
  return (
    <Frame
      label={describeDay(day)}
      padding={padding}
      style={{ alignItems: 'center', flexGap: 6, justifyContent: 'center' }}
    >
      <Energy barHeight={6} day={day} size={19} width={inner} />
      <MacroColumns day={{ ...day, goal: null }} showLabels={false} width={inner} />
    </Frame>
  );
}

function MessageWidget({ status }: { status: 'noData' | 'signedOut' }) {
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
      <Label size={12}>{text}</Label>
    </Frame>
  );
}

/** Only buttons to add food. */
function ActionsWidget({ height, width }: SizeProps) {
  const padding = 10;
  return (
    <Frame label='Veles' padding={padding} style={{ justifyContent: 'center' }}>
      <ActionButtons
        height={Math.min(64, height - padding * 2)}
        showLabels={height >= 66}
        width={width - padding * 2}
      />
    </Frame>
  );
}

/** Names as in `app.json`. An added widget keeps its name for life, so do not rename them. */
export const WIDGET_NAMES = ['CaloriesRing', 'CaloriesDay', 'CaloriesStrip', 'AddFood'] as const;
export type WidgetName = (typeof WIDGET_NAMES)[number];

const dayWidgets = { CaloriesDay: DayWidget, CaloriesRing: RingWidget, CaloriesStrip: StripWidget };

export function drawWidget(name: string, state: WidgetState, { height, width }: SizeProps) {
  // Fractions of a point would leave thin gaps between the parts.
  const size = { height: Math.floor(height), width: Math.floor(width) };
  if (name === 'AddFood') return <ActionsWidget {...size} />;
  if (state.status !== 'ready') return <MessageWidget status={state.status} />;
  const Widget = dayWidgets[name as Exclude<WidgetName, 'AddFood'>];
  return <Widget day={state.day} {...size} />;
}
