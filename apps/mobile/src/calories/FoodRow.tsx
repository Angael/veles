import { type ExtraNutrients, extraNutrientsOf } from '@/lib/nutrition';
import { Image } from 'expo-image';
import type { LucideIcon } from 'lucide-react-native';
import CheckIcon from 'lucide-react-native/icons/check';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatWhole, t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Txt } from '../ui/Txt';
import { ExtrasInline } from './ExtrasInline';
import { FoodIcon } from './FoodIcon';
import type { FoodCategory } from './types';

type FoodRowProps = {
  action?: ReactNode;
  carbs?: number | null;
  category?: FoodCategory | null;
  extras?: Partial<ExtraNutrients>;
  fat?: number | null;
  /** Replaces the photo, e.g. for recipes. */
  icon?: LucideIcon;
  imageUrl: string | null;
  /** Without kcal the row shows `meta` as a plain note. */
  kcal?: number | null;
  /** Small text under the name that tells what the row is. */
  kind?: string;
  /** Shown next to kcal, e.g. the weight. */
  meta?: string;
  name: string;
  onLongPress?: () => void;
  onPress?: () => void;
  /** Tapping the photo selects the row. */
  onToggle?: () => void;
  protein?: number | null;
  selected?: boolean;
  /** Smaller photo and no macros, for the search. */
  tight?: boolean;
};

/** Photo, name, kcal, and macros of one food; the same in the diary, the search, and recipes. */
export function FoodRow({
  action,
  carbs = null,
  category = null,
  extras,
  fat = null,
  icon: Icon,
  imageUrl,
  kcal,
  kind,
  meta,
  name,
  onLongPress,
  onPress,
  onToggle,
  protein = null,
  selected = false,
  tight = false,
}: FoodRowProps) {
  const mediaSize = tight ? 56 : 70;
  const media = (
    <View
      style={[
        styles.media,
        { height: mediaSize, width: mediaSize },
        Icon ? styles.iconMedia : null,
      ]}
    >
      {Icon ? <Icon color={colors.accent} size={22} strokeWidth={1.7} /> : null}
      {imageUrl && !Icon ? (
        <Image
          contentFit='cover'
          recyclingKey={imageUrl}
          source={imageUrl}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {imageUrl || Icon ? null : (
        <FoodIcon category={category} color={colors.mutedStrong} size={22} strokeWidth={1.7} />
      )}
      {selected ? (
        <View style={styles.check}>
          <View style={styles.checkBox}>
            <CheckIcon color='#ffffff' size={18} strokeWidth={2.6} />
          </View>
        </View>
      ) : null}
    </View>
  );

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected }}
      android_ripple={onPress ? { color: colors.ripple } : undefined}
      delayLongPress={350}
      disabled={!onPress && !onLongPress}
      onLongPress={onLongPress}
      onPress={onPress}
      style={[styles.row, selected ? styles.selected : null]}
    >
      {onToggle ? (
        <Pressable
          accessibilityLabel={t({ en: `Select ${name}`, pl: `Zaznacz: ${name}` })}
          accessibilityRole='checkbox'
          accessibilityState={{ checked: selected }}
          hitSlop={{ bottom: 8, left: 8, right: 4, top: 8 }}
          onPress={onToggle}
        >
          {media}
        </Pressable>
      ) : (
        media
      )}
      <View style={styles.body}>
        <Txt numberOfLines={3} size={16} tone='strong' weight='600'>
          {name}
        </Txt>
        {kind ? (
          <Txt size={12} style={styles.kind}>
            {kind}
          </Txt>
        ) : null}
        {kcal === undefined || kcal === null ? (
          <Txt size={12} tone='muted'>
            {meta}
          </Txt>
        ) : (
          <Txt size={12} style={styles.energy} tone='muted'>
            <Txt size={16} style={styles.kcal} weight='600'>
              {formatWhole(kcal)}
            </Txt>
            {' kcal'}
            {meta ? `    ${meta}` : ''}
          </Txt>
        )}
        {tight || kcal === undefined || kcal === null ? null : (
          <>
            <View style={styles.macros}>
              <Macro color='#ddf1fc' surface='rgba(125, 211, 252, 0.18)' value={protein} />
              <Macro color='#f9eddf' surface='rgba(251, 191, 122, 0.18)' value={fat} />
              <Macro color='#e6f5e8' surface='rgba(167, 227, 161, 0.18)' value={carbs} />
            </View>
            {extras ? <ExtrasInline values={extraNutrientsOf(extras)} /> : null}
          </>
        )}
      </View>
      {action}
    </Pressable>
  );
}

function Macro({
  color,
  surface,
  value,
}: {
  color: string;
  surface: string;
  value: number | null;
}) {
  return (
    <View style={[styles.macro, { backgroundColor: surface }]}>
      <Txt numberOfLines={1} size={14} style={[styles.macroText, { color }]} weight='600'>
        {formatWhole(value ?? 0)}
        <Txt size={11} style={{ color, opacity: 0.65 }}>
          {' g'}
        </Txt>
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, gap: 3 },
  check: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    backgroundColor: 'rgba(31, 79, 152, 0.72)',
    borderColor: colors.primaryBorder,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
  },
  checkBox: { backgroundColor: colors.primaryStrong, borderRadius: 7, padding: 5 },
  energy: { fontVariant: ['tabular-nums'] },
  iconMedia: {
    backgroundColor: 'transparent',
    borderColor: 'rgba(106, 177, 240, 0.35)',
    borderStyle: 'dashed',
    borderWidth: 1,
  },
  kcal: { color: '#d4edfa', fontVariant: ['tabular-nums'] },
  kind: { color: '#d4edfa' },
  macro: { alignItems: 'center', flex: 1, paddingVertical: 1 },
  macroText: { fontVariant: ['tabular-nums'] },
  macros: {
    borderRadius: radius.pill,
    flexDirection: 'row',
    marginTop: 1,
    overflow: 'hidden',
    width: 150,
  },
  media: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderRadius: 12,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: space.sm,
    paddingHorizontal: space.xs,
    paddingVertical: space.xs,
  },
  selected: { backgroundColor: colors.primarySurface },
});
