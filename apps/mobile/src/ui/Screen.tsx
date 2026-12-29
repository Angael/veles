import { useNavigation } from '@react-navigation/native';
import ChevronLeftIcon from 'lucide-react-native/icons/chevron-left';
import type { ReactNode, Ref } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n';
import { colors, space } from '../theme';
import { Btn } from './Btn';
import { DOCK_CLEARANCE } from './dockMetrics';
import { PageBackground } from './PageBackground';
import { Txt } from './Txt';

type ScreenProps = {
  /** Buttons at the right of the title. */
  actions?: ReactNode;
  children: ReactNode;
  /** Floats over the content, e.g. a `Fab` or a selection bar. */
  floating?: ReactNode;
  /** Main sections sit above the dock; other screens have a back button. */
  kind?: 'section' | 'task';
  onRefresh?: () => void;
  onScrollY?: (y: number) => void;
  refreshing?: boolean;
  scrollRef?: Ref<KeyboardAwareScrollViewRef>;
  /** Turn off for screens that scroll on their own. */
  scroll?: boolean;
  title: string;
};

/** Page frame: glow, title row, and a scroll area that keeps the focused field above the keyboard. */
export function Screen({
  actions,
  children,
  floating,
  kind = 'task',
  onRefresh,
  onScrollY,
  refreshing = false,
  scroll = true,
  scrollRef,
  title,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const bottom = insets.bottom + (kind === 'section' ? DOCK_CLEARANCE + 72 : space.xl);

  return (
    <View style={styles.screen}>
      <PageBackground />
      <View
        style={[
          styles.header,
          // Room for a button, so the page stays still when one appears.
          { minHeight: insets.top + 60, paddingTop: insets.top + space.xs },
        ]}
      >
        {kind === 'task' ? (
          <Btn
            icon={ChevronLeftIcon}
            label={t({ en: 'Back', pl: 'Wstecz' })}
            onPress={() => navigation.goBack()}
            variant='outline'
          />
        ) : null}
        <Txt
          accessibilityRole='header'
          numberOfLines={1}
          size={kind === 'section' ? 22 : 20}
          style={styles.title}
          tone='strong'
          weight='600'
        >
          {title}
        </Txt>
        {actions}
      </View>
      {scroll ? (
        <KeyboardAwareScrollView
          bottomOffset={space.xl}
          contentContainerStyle={[styles.content, { paddingBottom: bottom }]}
          keyboardShouldPersistTaps='handled'
          onScroll={onScrollY ? (event) => onScrollY(event.nativeEvent.contentOffset.y) : undefined}
          ref={scrollRef}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                colors={[colors.accent]}
                onRefresh={onRefresh}
                progressBackgroundColor={colors.surfaceSolid}
                refreshing={refreshing}
              />
            ) : undefined
          }
          scrollEventThrottle={32}
          style={styles.scroll}
        >
          {children}
        </KeyboardAwareScrollView>
      ) : (
        <View style={styles.scroll}>{children}</View>
      )}
      {floating}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: space.md, paddingHorizontal: space.sm, paddingTop: space.xs },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: space.sm,
    paddingBottom: space.xs,
    paddingHorizontal: space.sm,
  },
  screen: { backgroundColor: colors.page, flex: 1 },
  scroll: { flex: 1 },
  title: { flex: 1 },
});
