import { EXTRA_NUTRIENTS } from '@/lib/nutrition';
import { EXTRA_NUTRIENT_SHORT_LABELS } from '@/lib/nutritionLabels';
import { FlexWidget } from 'react-native-android-widget';
import { MACROS } from '../calories/macros';
import { formatWhole, t } from '../i18n';
import { colors, extraNutrientColors } from '../theme';
import type { WidgetDay } from './widgetDay';
import { Bar, formatExtra, Label } from './widgetParts';

type NutrientColumn = {
  color: `#${string}`;
  format: (value: number) => string;
  goal: number | null;
  key: string;
  label: string;
  /** `max` turns red above the goal; `min` is a goal to reach, so more is never too much. */
  limit?: 'max' | 'min';
  shortLabel: string;
  value: number;
};

type ColumnsProps = { columns: NutrientColumn[]; showLabels: boolean; width: number };

/** Three nutrients side by side. Without room for names, their first letters stay. */
function NutrientColumns({ columns, showLabels, width }: ColumnsProps) {
  const gap = 12;
  const column = Math.floor((width - gap * 2) / 3);
  const narrow = column < 82;
  return (
    <FlexWidget style={{ flexDirection: 'row', flexGap: gap, width }}>
      {columns.map(({ color, format, goal, key, label, limit, shortLabel, value }) => {
        const over = limit === 'max' && goal !== null && value > goal;
        const valueColor = showLabels ? colors.textStrong : color;
        return (
          <FlexWidget key={key} style={{ flexGap: 3, width: column }}>
            {showLabels ? (
              <Label color={color} size={12} weight='SemiBold'>
                {narrow ? shortLabel : label}
              </Label>
            ) : null}
            <FlexWidget style={{ alignItems: 'flex-end', flexDirection: 'row' }}>
              <Label
                color={over ? colors.dangerStrong : valueColor}
                size={narrow ? 13 : 14}
                weight='SemiBold'
              >
                {showLabels ? format(value) : `${label.charAt(0)} ${format(value)}`}
              </Label>
              <Label color={colors.mutedStrong} size={narrow ? 11 : 12}>
                {goal === null ? ' g' : ` / ${limit === 'min' ? '≥' : ''}${format(goal)} g`}
              </Label>
            </FlexWidget>
            {goal === null ? null : (
              <Bar
                color={color}
                goal={goal}
                height={5}
                value={limit === 'min' ? Math.min(value, goal) : value}
                width={column}
              />
            )}
          </FlexWidget>
        );
      })}
    </FlexWidget>
  );
}

function macroColumns(day: WidgetDay): NutrientColumn[] {
  return MACROS.map(({ color, key, label }) => ({
    color,
    format: (value) => formatWhole(value),
    goal: day.goal?.[key] ?? null,
    key,
    label,
    shortLabel: key === 'carbs' ? t({ en: 'Carbs', pl: 'Węgle' }) : label,
    value: day.totals[key] ?? 0,
  }));
}

function extraColumns(day: WidgetDay): NutrientColumn[] {
  return EXTRA_NUTRIENTS.map((key) => {
    const name = t(EXTRA_NUTRIENT_SHORT_LABELS[key]);
    const label = name.charAt(0).toUpperCase() + name.slice(1);
    return {
      color: extraNutrientColors[key],
      format: (value) => formatExtra(key, value),
      goal: day.goal?.[key] ?? null,
      key,
      label,
      limit: key === 'fiber' ? 'min' : 'max',
      shortLabel: label,
      value: day.totals[key] ?? 0,
    };
  });
}

type DayColumnsProps = { day: WidgetDay; width: number };

/** Protein, fat, and carbs. */
export function MacroColumns({
  day,
  showLabels,
  width,
}: DayColumnsProps & { showLabels: boolean }) {
  return <NutrientColumns columns={macroColumns(day)} showLabels={showLabels} width={width} />;
}

/** Salt, saturated fat, and fiber. */
export function ExtraColumns({ day, width }: DayColumnsProps) {
  return <NutrientColumns columns={extraColumns(day)} showLabels width={width} />;
}

/** Height of one row of `NutrientRows` with the space below it. */
export const NUTRIENT_ROW = 27;

/** One nutrient in each line, for a tall and narrow widget. */
export function NutrientRows({ day, extras, width }: DayColumnsProps & { extras: boolean }) {
  const rows = [...macroColumns(day), ...(extras ? extraColumns(day) : [])];
  return (
    <FlexWidget style={{ flexGap: 6, width }}>
      {rows.map(({ color, format, goal, key, limit, shortLabel, value }) => (
        <FlexWidget key={key} style={{ flexGap: 3, width }}>
          <FlexWidget style={{ flexDirection: 'row', width }}>
            <Label color={color} size={11} weight='SemiBold'>
              {shortLabel}
            </Label>
            <FlexWidget style={{ flex: 1 }} />
            <Label
              color={
                limit === 'max' && goal !== null && value > goal
                  ? colors.dangerStrong
                  : colors.textStrong
              }
              size={11}
              weight='SemiBold'
            >
              {format(value)}
            </Label>
            <Label color={colors.mutedStrong} size={11}>
              {goal === null ? ' g' : ` / ${format(goal)}`}
            </Label>
          </FlexWidget>
          {goal === null ? null : (
            <Bar
              color={color}
              goal={goal}
              height={4}
              value={limit === 'min' ? Math.min(value, goal) : value}
              width={width}
            />
          )}
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}

/** "P 104  F 48  C 121": each in its own third, so a long number cannot push out the last one. */
export function MacroLetters({
  align = 'center',
  day,
  size,
  width,
}: DayColumnsProps & { align?: 'center' | 'flex-start'; size: number }) {
  const column = Math.floor(width / 3);
  return (
    <FlexWidget style={{ flexDirection: 'row', width: column * 3 }}>
      {macroColumns(day).map(({ color, format, key, label, value }) => (
        <FlexWidget key={key} style={{ alignItems: align, width: column }}>
          <Label color={color} size={size} weight='SemiBold'>
            {`${label.charAt(0)} ${format(value)}`}
          </Label>
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}
