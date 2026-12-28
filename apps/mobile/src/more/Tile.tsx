import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { nav } from '../navigation/navigation';
import { type SectionKey, sections } from '../navigation/sections';
import { colors, radius, space } from '../theme';
import { PressableScale } from '../ui/PressableScale';
import { Txt } from '../ui/Txt';

type TileProps = {
  children: ReactNode;
  /** Order on the page: the tiles come in one after another. */
  index: number;
  section: SectionKey;
  wide?: boolean;
};

/** Opens a section and shows its newest value. */
export function Tile({ children, index, section, wide = false }: TileProps) {
  const { icon: Icon, label } = sections[section];

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 35).duration(240)}
      style={wide ? styles.wide : styles.half}
    >
      <PressableScale
        label={label}
        onPress={() => nav.toSection(section)}
        style={styles.tile}
        wrapperStyle={styles.wrapper}
      >
        <View style={styles.heading}>
          <Txt size={16} style={styles.title} tone='strong' weight='600'>
            {label}
          </Txt>
          <Icon color={colors.accent} size={19} strokeWidth={1.8} />
        </View>
        {children}
      </PressableScale>
    </Animated.View>
  );
}

/** Main value of a tile with a smaller explanation under it. */
export function TileValue({ note, value }: { note?: string; value: string }) {
  return (
    <View style={styles.value}>
      <Txt numberOfLines={1} size={17} tone='strong' weight='600'>
        {value}
      </Txt>
      {note ? (
        <Txt numberOfLines={1} size={13} tone='muted'>
          {note}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  half: { flexBasis: '45%', flexGrow: 1 },
  heading: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
  tile: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flex: 1,
    gap: space.xs,
    minHeight: 104,
    padding: 14,
  },
  title: { flex: 1 },
  value: { flex: 1, gap: 1, justifyContent: 'flex-end' },
  wide: { flexBasis: '100%' },
  wrapper: { flex: 1 },
});
