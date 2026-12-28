import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { LucideIcon } from 'lucide-react-native';
import CookingPotIcon from 'lucide-react-native/icons/cooking-pot';
import DumbbellIcon from 'lucide-react-native/icons/dumbbell';
import FlameIcon from 'lucide-react-native/icons/flame';
import LayoutGridIcon from 'lucide-react-native/icons/layout-grid';
import NotebookPenIcon from 'lucide-react-native/icons/notebook-pen';
import ScaleIcon from 'lucide-react-native/icons/scale';
import StickyNoteIcon from 'lucide-react-native/icons/sticky-note';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { DOCK_HEIGHT, DOCK_MARGIN } from '../ui/dockMetrics';
import { Txt } from '../ui/Txt';
import type { TabParams } from './navigation';

const tabs: Record<keyof TabParams, { icon: LucideIcon; label: string }> = {
  Body: { icon: ScaleIcon, label: t({ en: 'Body', pl: 'Miary' }) },
  Calories: { icon: FlameIcon, label: t({ en: 'Calories', pl: 'Kalorie' }) },
  Diary: { icon: NotebookPenIcon, label: t({ en: 'Diary', pl: 'Dziennik' }) },
  More: { icon: LayoutGridIcon, label: t({ en: 'More', pl: 'Więcej' }) },
  Notes: { icon: StickyNoteIcon, label: t({ en: 'Notes', pl: 'Notatki' }) },
  Recipes: { icon: CookingPotIcon, label: t({ en: 'Recipes', pl: 'Przepisy' }) },
  Workouts: { icon: DumbbellIcon, label: t({ en: 'Workouts', pl: 'Treningi' }) },
};

/** Floating bottom navigation, the same as on the website. */
export function Dock({ descriptors, navigation, state }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const activeKey = state.routes[state.index]?.key ?? '';
  // A screen hides the dock while it shows its own bar there, e.g. for selected products.
  const { tabBarStyle } = descriptors[activeKey]?.options ?? {};
  if (tabBarStyle && 'display' in tabBarStyle && tabBarStyle.display === 'none') return null;

  return (
    <View
      accessibilityRole='tablist'
      style={[styles.dock, { bottom: insets.bottom + DOCK_MARGIN }]}
    >
      {state.routes.map((route, index) => {
        const active = index === state.index;
        const { icon: Icon, label } = tabs[route.name as keyof TabParams];

        return (
          <Pressable
            accessibilityLabel={label}
            accessibilityRole='tab'
            accessibilityState={{ selected: active }}
            android_ripple={{ borderless: true, color: colors.ripple, radius: 40 }}
            key={route.key}
            onPress={() => {
              const event = navigation.emit({
                canPreventDefault: true,
                target: route.key,
                type: 'tabPress',
              });
              if (!active && !event.defaultPrevented) navigation.navigate(route.name);
            }}
            style={styles.item}
          >
            <View style={[styles.indicator, active ? styles.indicatorActive : null]}>
              <Icon color={active ? colors.textStrong : colors.muted} size={20} strokeWidth={1.9} />
            </View>
            <Txt
              maxFontSizeMultiplier={1.1}
              numberOfLines={1}
              size={11}
              tone={active ? 'strong' : 'muted'}
              weight='600'
            >
              {label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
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
    paddingHorizontal: 6,
    position: 'absolute',
    right: space.xs,
  },
  indicator: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 27,
    justifyContent: 'center',
    width: 42,
  },
  indicatorActive: {
    backgroundColor: colors.primarySurfaceStrong,
    borderColor: colors.primaryBorder,
  },
  item: { alignItems: 'center', flex: 1, gap: 2, justifyContent: 'center' },
});
