import { setStringAsync } from 'expo-clipboard';
import CheckIcon from 'lucide-react-native/icons/check';
import CopyIcon from 'lucide-react-native/icons/copy';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { successFeedback } from '../ui/haptics';
import { Txt } from '../ui/Txt';

type CopyBlockProps = { code: string; label: string; numberOfLines?: number };

/** Text that is copied with one tap anywhere on it. */
export function CopyBlock({ code, label, numberOfLines }: CopyBlockProps) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? CheckIcon : CopyIcon;

  async function copy() {
    await setStringAsync(code);
    successFeedback();
    setCopied(true);
  }

  return (
    <Pressable
      accessibilityLabel={t({ en: `Copy: ${label}`, pl: `Skopiuj: ${label}` })}
      accessibilityRole='button'
      android_ripple={{ color: colors.ripple, foreground: true }}
      onPress={() => void copy()}
      style={[styles.block, copied ? styles.copied : null]}
    >
      <View style={styles.top}>
        <Txt numberOfLines={1} size={13} style={styles.label} tone='muted'>
          {label}
        </Txt>
        <Icon color={copied ? colors.success : colors.accent} size={15} />
        <Txt size={13} tone={copied ? 'success' : 'default'} weight='500'>
          {copied ? t({ en: 'Copied', pl: 'Skopiowano' }) : t({ en: 'Copy', pl: 'Skopiuj' })}
        </Txt>
      </View>
      <Txt numberOfLines={numberOfLines} size={13} style={styles.code}>
        {code}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: colors.inset,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    borderWidth: 1,
    gap: space.xs,
    overflow: 'hidden',
    padding: space.sm,
  },
  code: { fontFamily: 'monospace', lineHeight: 19 },
  copied: { borderColor: colors.successBorder },
  label: { flex: 1 },
  top: { alignItems: 'center', flexDirection: 'row', gap: 6 },
});
