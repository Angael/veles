import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { LucideIcon } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { DOCK_HEIGHT, DOCK_MARGIN } from '../ui/dockMetrics';
import { longPressFeedback, tick } from '../ui/haptics';
import { Txt } from '../ui/Txt';
import { DockEditor } from './DockEditor';
import { useDockPrefs } from './dockPrefs';
import { moreSection, sections } from './sections';

const PADDING = 6;
const INDICATOR_WIDTH = 44;
const GLIDE = { dampingRatio: 0.78, duration: 380 };

/** Floating bottom navigation: the sections the user pinned, then More. Hold it to change it. */
export function Dock({ descriptors, navigation, state }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { order, pinned } = useDockPrefs();
  const [width, setWidth] = useState(0);
  const [editing, setEditing] = useState(false);
  const active = state.routes[state.index];
  const names = [...order.filter((key) => pinned.includes(key)), 'More' as const];
  // More looks current while a section that is not pinned is open.
  const activeIndex = names.findIndex((name) => name === active?.name);
  const current = activeIndex === -1 ? names.length - 1 : activeIndex;
  // A screen hides the dock while it shows its own bar there, e.g. for selected products.
  const { tabBarStyle } = descriptors[active?.key ?? '']?.options ?? {};
  const hidden = tabBarStyle && 'display' in tabBarStyle && tabBarStyle.display === 'none';

  function open(name: (typeof names)[number]) {
    const route = state.routes.find((item) => item.name === name);
    if (!route) return;
    const event = navigation.emit({ canPreventDefault: true, target: route.key, type: 'tabPress' });
    if (route.key === active?.key || event.defaultPrevented) return;
    tick();
    navigation.navigate(name);
  }

  return (
    <>
      {hidden ? null : (
        <View
          accessibilityRole='tablist'
          onLayout={(event) => setWidth(event.nativeEvent.layout.width - 2 * (PADDING + 1))}
          style={[styles.dock, { bottom: insets.bottom + DOCK_MARGIN }]}
        >
          {width > 0 ? <Indicator index={current} itemWidth={width / names.length} /> : null}
          {names.map((name, index) => (
            <DockItem
              active={index === current}
              key={name}
              onLongPress={() => {
                longPressFeedback();
                setEditing(true);
              }}
              onPress={() => open(name)}
              {...(name === 'More' ? moreSection : sections[name])}
            />
          ))}
        </View>
      )}
      <DockEditor onClose={() => setEditing(false)} open={editing} />
    </>
  );
}

/** One pill that glides to the open section. */
function Indicator({ index, itemWidth }: { index: number; itemWidth: number }) {
  const reduceMotion = useReducedMotion();
  const target = PADDING + index * itemWidth + (itemWidth - INDICATOR_WIDTH) / 2;
  const x = useSharedValue(target);

  useEffect(() => {
    x.set(reduceMotion ? target : withSpring(target, GLIDE));
  }, [reduceMotion, target, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return <Animated.View style={[styles.indicator, style]} />;
}

type DockItemProps = {
  active: boolean;
  icon: LucideIcon;
  label: string;
  onLongPress: () => void;
  onPress: () => void;
};

function DockItem({ active, icon: Icon, label, onLongPress, onPress }: DockItemProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!active || reduceMotion) return;
    scale.set(
      withSequence(
        withTiming(0.82, { duration: 70 }),
        withSpring(1, { dampingRatio: 0.45, duration: 420 }),
      ),
    );
  }, [active, reduceMotion, scale]);
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Pressable
      accessibilityHint={t({ en: 'Hold to change the bar', pl: 'Przytrzymaj, aby zmienić pasek' })}
      accessibilityLabel={label}
      accessibilityRole='tab'
      accessibilityState={{ selected: active }}
      android_ripple={{ borderless: true, color: colors.ripple, radius: 34 }}
      onLongPress={onLongPress}
      onPress={onPress}
      style={styles.item}
    >
      <Animated.View style={[styles.icon, iconStyle]}>
        <Icon color={active ? colors.textStrong : colors.muted} size={20} strokeWidth={1.9} />
      </Animated.View>
      <Txt
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.1}
        minimumFontScale={0.8}
        numberOfLines={1}
        size={11}
        tone={active ? 'strong' : 'muted'}
        weight='600'
      >
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dock: {
    backgroundColor: colors.surfaceSolid,
    borderColor: 'rgba(148, 163, 184, 0.26)',
    borderRadius: radius.pill,
    borderWidth: 1,
    elevation: 10,
    flexDirection: 'row',
    height: DOCK_HEIGHT,
    left: space.xs,
    paddingHorizontal: PADDING,
    position: 'absolute',
    right: space.xs,
  },
  icon: { alignItems: 'center', height: 27, justifyContent: 'center' },
  indicator: {
    backgroundColor: colors.primarySurfaceStrong,
    borderColor: colors.primaryBorder,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 27,
    left: 0,
    position: 'absolute',
    top: 7,
    width: INDICATOR_WIDTH,
  },
  item: { alignItems: 'center', flex: 1, gap: 2, justifyContent: 'center' },
});
