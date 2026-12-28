import type { LucideIcon } from 'lucide-react-native';
import ExternalLinkIcon from 'lucide-react-native/icons/external-link';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, space } from '../theme';
import { Txt } from '../ui/Txt';

type LinkRowProps = { description: string; icon: LucideIcon; label: string; url: string };

/** Opens a page of the website in the browser. */
export function LinkRow({ description, icon: Icon, label, url }: LinkRowProps) {
  return (
    <Pressable
      accessibilityRole='link'
      android_ripple={{ color: colors.ripple, foreground: true }}
      onPress={() => void Linking.openURL(url)}
      style={styles.row}
    >
      <Icon color={colors.accent} size={22} strokeWidth={1.8} />
      <View style={styles.text}>
        <Txt tone='strong' weight='600'>
          {label}
        </Txt>
        <Txt size={13} tone='muted'>
          {description}
        </Txt>
      </View>
      <ExternalLinkIcon color={colors.mutedStrong} size={17} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    borderRadius: radius.sm,
    flexDirection: 'row',
    gap: space.sm,
    minHeight: 52,
    overflow: 'hidden',
  },
  text: { flex: 1, gap: 1 },
});
