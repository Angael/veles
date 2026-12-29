import { FlexWidget, OverlapWidget, SvgWidget } from 'react-native-android-widget';
import { MACROS } from '../calories/macros';
import { formatWhole, t } from '../i18n';
import { colors } from '../theme';
import { MacroLetters, NUTRIENT_ROW, NutrientRows } from './Nutrients';
import type { WidgetDay } from './widgetDay';
import { Bar, describeDay, Frame, Label, leftColor, leftText } from './widgetParts';
import { ringSvg } from './widgetSvg';

export type SizeProps = { height: number; width: number };
export type DayProps = SizeProps & { day: WidgetDay };
export type FullDayProps = DayProps & { extras?: boolean };

type RingProps = { day: WidgetDay; size: number };

/** kcal in a ring; a small ring keeps only the number. */
export function Ring({ day: { goal, totals }, size }: RingProps) {
  const scale = size / 140;
  const details = size >= 84;
  const number = details ? 32 * scale : size * 0.28;
  return (
    <OverlapWidget style={{ height: size, width: size }}>
      <SvgWidget
        style={{ height: size, width: size }}
        svg={ringSvg(size, Math.max(5, Math.round(12 * scale)), totals.kcal, goal?.kcal ?? 0)}
      />
      <FlexWidget
        style={{ alignItems: 'center', height: size, justifyContent: 'center', width: size }}
      >
        <Label color={colors.textStrong} size={Math.round(number)} weight='SemiBold'>
          {formatWhole(totals.kcal)}
        </Label>
        {details ? (
          <Label color={colors.mutedStrong} size={Math.round(12 * scale)}>
            {goal ? `/ ${formatWhole(goal.kcal)} kcal` : 'kcal'}
          </Label>
        ) : null}
        {details && goal ? (
          <Label
            color={leftColor(totals.kcal, goal.kcal)}
            size={Math.round(12 * scale)}
            style={{ marginTop: 2 }}
            weight='Medium'
          >
            {leftText(totals.kcal, goal.kcal)}
          </Label>
        ) : null}
      </FlexWidget>
    </OverlapWidget>
  );
}

/** A ring, and below it as much as there is room for: nothing, three numbers, or rows with goals. */
export function RingWidget({ day, extras = false, height, width }: FullDayProps) {
  const padding = 12;
  const inner = width - padding * 2;
  const space = height - padding * 2;
  const largest = Math.min(inner, 180);
  const rowsHeight = NUTRIENT_ROW * 3 + 8;
  const showRows = space - rowsHeight >= Math.min(largest, 90);
  const showExtras = extras && space - rowsHeight - NUTRIENT_ROW * 3 >= Math.min(largest, 90);
  const showLetters = !showRows && (height - width > 6 || height > 190);
  const used = rowsHeight + (showExtras ? NUTRIENT_ROW * 3 : 0);
  const lettersHeight = showLetters ? 24 : 0;
  const ring = Math.floor(Math.min(largest, space - (showRows ? used : lettersHeight)));

  return (
    <Frame
      label={describeDay(day, showExtras)}
      padding={padding}
      style={{ alignItems: 'center', flexGap: 10, justifyContent: 'center' }}
    >
      <Ring day={day} size={ring} />
      {showRows ? (
        <NutrientRows day={day} extras={showExtras} width={Math.min(inner, 200)} />
      ) : null}
      {showLetters ? (
        <MacroLetters day={day} size={width < 150 ? 12 : 13} width={Math.min(inner, 180)} />
      ) : null}
    </Frame>
  );
}

/** One cell wide: a small ring; in a taller one also what is left and the macros. */
export function MiniWidget({ day, height, width }: DayProps) {
  const { goal, totals } = day;
  const padding = 6;
  const ring = Math.min(width, height) - padding * 2;
  const space = height - padding * 2 - ring;
  return (
    <Frame
      label={describeDay(day)}
      padding={padding}
      style={{ alignItems: 'center', flexGap: 5, justifyContent: 'center' }}
    >
      <Ring day={day} size={ring} />
      {goal && space >= 38 ? (
        <FlexWidget style={{ alignItems: 'center' }}>
          <Label size={10}>
            {totals.kcal > goal.kcal
              ? t({ en: 'over', pl: 'ponad' })
              : t({ en: 'left', pl: 'zostało' })}
          </Label>
          <Label color={leftColor(totals.kcal, goal.kcal)} size={13} weight='SemiBold'>
            {formatWhole(Math.abs(goal.kcal - totals.kcal))}
          </Label>
        </FlexWidget>
      ) : null}
      {space >= 105
        ? MACROS.map(({ color, key, label }) => (
            <Label color={color} key={key} size={12} weight='SemiBold'>
              {`${label.charAt(0)} ${formatWhole(totals[key] ?? 0)}`}
            </Label>
          ))
        : null}
    </Frame>
  );
}

type KcalBarProps = { day: WidgetDay; width: number };

/** Eaten kcal above the goal bar, for places too low for a ring. */
export function KcalBar({ day: { goal, totals }, width }: KcalBarProps) {
  // The eaten number must stay whole, so a very narrow place drops the goal, not the digits.
  const tight = width < 96;
  return (
    <FlexWidget style={{ flexGap: 6, width }}>
      <FlexWidget style={{ alignItems: 'flex-end', flexDirection: 'row', width }}>
        <Label color={colors.textStrong} size={tight ? 18 : 22} weight='SemiBold'>
          {formatWhole(totals.kcal)}
        </Label>
        {tight ? null : (
          <Label color={colors.mutedStrong} size={11} style={{ paddingBottom: 3 }}>
            {goal ? ` / ${formatWhole(goal.kcal)}` : ' kcal'}
          </Label>
        )}
      </FlexWidget>
      {goal ? (
        <Bar color={colors.accent} goal={goal.kcal} height={6} value={totals.kcal} width={width} />
      ) : null}
    </FlexWidget>
  );
}

/** Two or three cells wide and one high: kcal, the bar, and the macros when they fit. */
export function SmallWidget({ day, height, width }: DayProps) {
  const { goal, totals } = day;
  const padding = 12;
  const inner = width - padding * 2;
  return (
    <Frame
      label={describeDay(day)}
      padding={padding}
      style={{ flexGap: 6, justifyContent: 'center' }}
    >
      <KcalBar day={day} width={inner} />
      {goal && height >= 104 ? (
        <Label color={leftColor(totals.kcal, goal.kcal)} size={11} weight='Medium'>
          {leftText(totals.kcal, goal.kcal)}
        </Label>
      ) : null}
      {height >= 80 ? <MacroLetters align='flex-start' day={day} size={11} width={inner} /> : null}
    </Frame>
  );
}
