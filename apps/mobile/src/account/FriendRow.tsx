import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { space } from '../theme';
import { Txt } from '../ui/Txt';
import { Avatar } from './Avatar';

type FriendRowProps = { actions: ReactNode; detail: string; image?: string | null; name: string };

export function FriendRow({ actions, detail, image, name }: FriendRowProps) {
  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(140)}
      layout={LinearTransition.duration(200)}
      style={styles.row}
    >
      <Avatar image={image} name={name} />
      <View style={styles.text}>
        <Txt numberOfLines={1} tone='strong' weight='600'>
          {name}
        </Txt>
        <Txt numberOfLines={2} size={13} tone='muted'>
          {detail}
        </Txt>
      </View>
      {actions}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: space.xs, minHeight: 56 },
  text: { flex: 1, gap: 1, marginLeft: 4 },
});
