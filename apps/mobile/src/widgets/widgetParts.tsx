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
import { EXTRA_NUTRIENT_FRACTION_DIGITS, EXTRA_NUTRIENT_LABELS } from '@/lib/nutritionLabels';
import { formatNumber, formatWhole, t } from '../i18n';
import { MACROS } from '../calories/macros';
import { colors } from '../theme';
import type { WidgetDay } from './widgetDay';
import { barSvg, WIDGET_BACKGROUND } from './widgetSvg';

/** Links into the app; `RootNavigator` maps them to screens. */
const LINKS = {
  calories: 'veles://calories',
  camera: 'veles://create-food?log=true&mode=photos',
  quickAdd: 'veles://quick-add',
  scan: 'veles://scan-food',
  search: 'veles://food-search',
};

export const openLink = (link: keyof typeof LINKS) => ({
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

/** Red once the goal is passed. */
export const leftColor = (kcal: number, goal: number) =>
  kcal > goal ? colors.dangerStrong : colors.accent;

type BarProps = { color: string; goal: number; height: number; value: number; width: number };

export function Bar({ color, goal, height, value, width }: BarProps) {
  return <SvgWidget style={{ height, width }} svg={barSvg(width, height, color, value, goal)} />;
}

export function formatExtra(key: ExtraNutrient, value: number) {
  return formatNumber(value, { maximumFractionDigits: EXTRA_NUTRIENT_FRACTION_DIGITS[key] });
}
