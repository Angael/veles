import type { ReactNode } from 'react';
import {
  type ColorProp,
  FlexWidget,
  type FlexWidgetStyle,
  SvgWidget,
  TextWidget,
  type TextWidgetStyle,
} from 'react-native-android-widget';
import { EXTRA_NUTRIENTS, type ExtraNutrient } from '@/lib/nutrition';
import {
  EXTRA_NUTRIENT_FRACTION_DIGITS,
  EXTRA_NUTRIENT_LABELS,
  EXTRA_NUTRIENT_SHORT_LABELS,
} from '@/lib/nutritionLabels';
import { formatNumber, formatWhole, t } from '../i18n';
import { MACROS } from '../calories/macros';
import { colors, extraNutrientColors } from '../theme';
import type { WidgetDay } from './widgetDay';
import { barSvg, iconSvg, WIDGET_BACKGROUND, type WidgetIcon } from './widgetSvg';

/** Links into the app; `RootNavigator` maps them to screens. */
const LINKS = {
  calories: 'veles://calories',
  camera: 'veles://create-food?log=true&mode=photos',
  quickAdd: 'veles://quick-add',
  scan: 'veles://scan-food',
  search: 'veles://food-search',
};

const openLink = (link: keyof typeof LINKS) => ({
  clickAction: 'OPEN_URI',
  clickActionData: { uri: LINKS[link] },
});

type TextProps = {
  children: string;
  color?: ColorProp;
  size: number;
  style?: TextWidgetStyle;
  weight?: 'Medium' | 'Regular' | 'SemiBold';
};

const FONTS = {
  Medium: 'Geist_500Medium',
  Regular: 'Geist_400Regular',
  SemiBold: 'Geist_600SemiBold',
};

/** Text that ignores the system font size: a widget has a fixed place for each text. */
export function Label({
  children,
  color = colors.muted,
  size,
  style,
  weight = 'Regular',
}: TextProps) {
  return (
    <TextWidget
      allowFontScaling={false}
      maxLines={1}
      style={{ color, fontFamily: FONTS[weight], fontSize: size, ...style }}
      text={children}
      truncate='END'
    />
  );
}

type FrameProps = { children: ReactNode; label: string; padding: number; style?: FlexWidgetStyle };

/** Dark rounded card; a tap anywhere outside the buttons opens the diary. */
export function Frame({ children, label, padding, style }: FrameProps) {
  return (
    <FlexWidget
      {...openLink('calories')}
      accessibilityLabel={label}
      style={{
        backgroundColor: WIDGET_BACKGROUND,
        backgroundGradient: { from: '#12242f', orientation: 'TL_BR', to: '#0a0d12' },
        borderRadius: 24,
        height: 'match_parent',
        padding,
        width: 'match_parent',
        ...style,
      }}
    >
      {children}
    </FlexWidget>
  );
}

export function describeDay({ goal, totals }: WidgetDay, withExtras = false) {
  const kcal = goal
    ? `${formatWhole(totals.kcal)} / ${formatWhole(goal.kcal)} kcal`
    : `${formatWhole(totals.kcal)} kcal`;
  const macros = MACROS.map(({ key, label }) => `${label} ${formatWhole(totals[key] ?? 0)} g`);
  const extras = EXTRA_NUTRIENTS.map(
    (key) => `${t(EXTRA_NUTRIENT_LABELS[key])} ${formatExtra(key, totals[key] ?? 0)} g`,
  );
  return ['Veles', kcal, ...macros, ...(withExtras ? extras : [])].join(', ');
}

export function leftText(kcal: number, goal: number) {
  const rest = formatWhole(Math.abs(goal - kcal));
  return kcal > goal
    ? t({ en: `${rest} over`, pl: `${rest} ponad` })
    : t({ en: `${rest} left`, pl: `zostało ${rest}` });
}

type BarProps = { color: string; goal: number; height: number; value: number; width: number };

export function Bar({ color, goal, height, value, width }: BarProps) {
  return <SvgWidget style={{ height, width }} svg={barSvg(width, height, color, value, goal)} />;
}

type NutrientColumn = {
  color: `#${string}`;
  format: (value: number) => string;
  goal: number | null;
  key: string;
  label: string;
  /** `max` turns red above the goal; `min` is a goal to reach, so more is never too much. */
  limit?: 'max' | 'min';
  value: number;
};

type ColumnsProps = { columns: NutrientColumn[]; showLabels: boolean; width: number };

/** Three nutrients side by side. Without room for names, their first letters stay. */
function NutrientColumns({ columns, showLabels, width }: ColumnsProps) {
  const gap = 12;
  const column = Math.floor((width - gap * 2) / 3);
  return (
    <FlexWidget style={{ flexDirection: 'row', flexGap: gap, width }}>
      {columns.map(({ color, format, goal, key, label, limit, value }) => {
        const over = limit === 'max' && goal !== null && value > goal;
        const valueColor = showLabels ? colors.textStrong : color;
        return (
          <FlexWidget key={key} style={{ flexGap: 3, width: column }}>
            {showLabels ? (
              <Label color={color} size={12} weight='SemiBold'>
                {label}
              </Label>
            ) : null}
            <FlexWidget style={{ alignItems: 'flex-end', flexDirection: 'row' }}>
              <Label color={over ? colors.dangerStrong : valueColor} size={14} weight='SemiBold'>
                {showLabels ? format(value) : `${label.charAt(0)} ${format(value)}`}
              </Label>
              <Label color={colors.mutedStrong} size={12}>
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

type DayColumnsProps = { day: WidgetDay; width: number };

/** Protein, fat, and carbs. */
export function MacroColumns({
  day,
  showLabels,
  width,
}: DayColumnsProps & { showLabels: boolean }) {
  const columns = MACROS.map(({ color, key, label }) => ({
    color,
    format: (value: number) => formatWhole(value),
    goal: day.goal?.[key] ?? null,
    key,
    label,
    value: day.totals[key] ?? 0,
  }));
  return <NutrientColumns columns={columns} showLabels={showLabels} width={width} />;
}

function formatExtra(key: ExtraNutrient, value: number) {
  return formatNumber(value, { maximumFractionDigits: EXTRA_NUTRIENT_FRACTION_DIGITS[key] });
}

/** Salt, saturated fat, and fiber. */
export function ExtraColumns({ day, width }: DayColumnsProps) {
  const columns = EXTRA_NUTRIENTS.map((key) => {
    const label = t(EXTRA_NUTRIENT_SHORT_LABELS[key]);
    return {
      color: extraNutrientColors[key],
      format: (value: number) => formatExtra(key, value),
      goal: day.goal?.[key] ?? null,
      key,
      label: label.charAt(0).toUpperCase() + label.slice(1),
      limit: key === 'fiber' ? ('min' as const) : ('max' as const),
      value: day.totals[key] ?? 0,
    };
  });
  return <NutrientColumns columns={columns} showLabels width={width} />;
}

const ACTIONS: { icon: WidgetIcon; label: string; short: string }[] = [
  {
    icon: 'search',
    label: t({ en: 'Search food', pl: 'Szukaj jedzenia' }),
    short: t({ en: 'Search', pl: 'Szukaj' }),
  },
  {
    icon: 'scan',
    label: t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' }),
    short: t({ en: 'Scan', pl: 'Skanuj' }),
  },
  {
    icon: 'camera',
    label: t({ en: 'Log from photos', pl: 'Dodaj ze zdjęć' }),
    short: t({ en: 'Photo', pl: 'Zdjęcie' }),
  },
  {
    icon: 'quickAdd',
    label: t({ en: 'Quick add', pl: 'Szybkie dodawanie' }),
    short: 'kcal',
  },
];

type ActionButtonsProps = { height: number; showLabels?: boolean; width: number };

/** Ways to add food; each opens its screen at once. */
export function ActionButtons({ height, showLabels = false, width }: ActionButtonsProps) {
  const gap = 8;
  const button = Math.floor((width - gap * (ACTIONS.length - 1)) / ACTIONS.length);
  return (
    <FlexWidget style={{ flexDirection: 'row', flexGap: gap, width }}>
      {ACTIONS.map(({ icon, label, short }) => (
        <FlexWidget
          {...openLink(icon)}
          accessibilityLabel={label}
          key={icon}
          style={{
            alignItems: 'center',
            backgroundColor: '#1c2a36',
            borderRadius: 14,
            flexGap: 3,
            height,
            justifyContent: 'center',
            width: button,
          }}
        >
          <SvgWidget style={{ height: 20, width: 20 }} svg={iconSvg(icon)} />
          {showLabels ? (
            <Label color={colors.text} size={11} weight='Medium'>
              {short}
            </Label>
          ) : null}
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}
