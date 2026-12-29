import { getInitials } from '@/lib/getInitials';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';
import { Txt } from '../ui/Txt';

type AvatarProps = { image?: string | null; name: string; size?: number };

/** Photo of a person, with initials under it while it loads or when there is none. */
export function Avatar({ image, name, size = 42 }: AvatarProps) {
  return (
    <View
      importantForAccessibility='no-hide-descendants'
      style={[styles.avatar, { height: size, width: size }]}
    >
      <Txt size={Math.round(size * 0.38)} tone='strong' weight='600'>
        {getInitials(name)}
      </Txt>
      {image ? <Image contentFit='cover' source={image} style={StyleSheet.absoluteFill} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderStrong,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
