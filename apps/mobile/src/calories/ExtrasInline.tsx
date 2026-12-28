import { EXTRA_NUTRIENTS, type ExtraNutrients } from '@/lib/nutrition';
import { EXTRA_NUTRIENT_FRACTION_DIGITS, EXTRA_NUTRIENT_SHORT_LABELS } from '@/lib/nutritionLabels';
import { StyleSheet, View } from 'react-native';
import { useShowExtraNutrients } from '../api/user.query';
import { formatNumber, t } from '../i18n';
import { colors, limitColors } from '../theme';
import { Txt } from '../ui/Txt';
import { useExtraNutrientLimits } from './dashboard.query';

/** The color tells how much of the daily limit this one food uses. */
function limitColor(value: number, limit: number | null | undefined) {
  if (limit === null || limit === undefined) return colors.muted;
  if (value > limit) return limitColors.over;
  const share = limit > 0 ? value / limit : 0;
  if (share < 0.15) return limitColors.low;
  return share < 0.35 ? limitColors.medium : limitColors.high;
}

/** Salt, saturated fat, and fiber of one food as small text; unknown values are left out. */
export function ExtrasInline({ values }: { values: ExtraNutrients }) {
  const visible = useShowExtraNutrients();
  const limits = useExtraNutrientLimits();
  const known = EXTRA_NUTRIENTS.filter((key) => values[key] !== null);
  if (!visible || known.length === 0) return null;

  return (
    <View style={styles.row}>
      {known.map((key) => {
        const value = values[key] ?? 0;
        return (
          <Txt key={key} size={12} tone='muted'>
            <Txt
              size={12}
              // Fiber is a minimum, so it is never too much.
              style={{ color: limitColor(value, key === 'fiber' ? null : limits?.[key]) }}
              weight='600'
            >
              {formatNumber(value, { maximumFractionDigits: EXTRA_NUTRIENT_FRACTION_DIGITS[key] })}
            </Txt>
            {` g ${t(EXTRA_NUTRIENT_SHORT_LABELS[key])}`}
          </Txt>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { columnGap: 9, flexDirection: 'row', flexWrap: 'wrap' },
});
