import CloudCheckIcon from 'lucide-react-native/icons/cloud-check';
import CloudOffIcon from 'lucide-react-native/icons/cloud-off';
import CloudUploadIcon from 'lucide-react-native/icons/cloud-upload';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Txt } from '../ui/Txt';
import type { SaveState } from './useEntryEditor';

/** Small sign in the title row, so it stays visible above the keyboard. */
export function SaveIcon({ state }: { state: SaveState }) {
  const { color, icon: Icon, label } = describe(state);

  return (
    <View accessibilityLabel={label} accessibilityLiveRegion='polite' accessible>
      <Animated.View entering={FadeIn.duration(160)} key={label}>
        <Icon color={color} size={20} strokeWidth={1.9} />
      </Animated.View>
    </View>
  );
}

/** Shown while the server does not have the last change; the change is safe on the phone. */
export function UnsentNotice({ onRetry, state }: { onRetry: () => void; state: SaveState }) {
  if (state === 'saved' || state === 'saving') return null;

  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)}>
      <View style={styles.notice}>
        <Txt size={14} style={styles.text}>
          {t({
            en: 'Not sent yet. The changes are safe on this phone.',
            pl: 'Jeszcze niewysłane. Zmiany są bezpieczne na tym telefonie.',
          })}
        </Txt>
        <Btn loading={state === 'offline'} onPress={onRetry} size='sm' variant='outline'>
          {t({ en: 'Send', pl: 'Wyślij' })}
        </Btn>
      </View>
    </Animated.View>
  );
}

function describe(state: SaveState) {
  if (state === 'saved') {
    return {
      color: colors.mutedStrong,
      icon: CloudCheckIcon,
      label: t({ en: 'Saved', pl: 'Zapisano' }),
    };
  }
  if (state === 'saving') {
    return {
      color: colors.mutedStrong,
      icon: CloudUploadIcon,
      label: t({ en: 'Saving…', pl: 'Zapisywanie…' }),
    };
  }
  return {
    color: colors.warning,
    icon: CloudOffIcon,
    label: t({ en: 'Saved only on this phone', pl: 'Zapisano tylko na tym telefonie' }),
  };
}

const styles = StyleSheet.create({
  notice: {
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    gap: space.sm,
    padding: space.sm,
  },
  text: { flex: 1 },
});
