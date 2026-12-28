import { useEffect } from 'react';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { type SetType, SET_TYPE_LABELS, SET_TYPE_NOTES } from '@/pages/workouts/metrics';
import { t } from '../../i18n';
import { colors } from '../../theme';
import { Txt } from '../../ui/Txt';

export function TypeFlash({ type, close }: { type: SetType; close: () => void }) {
  useEffect(() => {
    const timer = setTimeout(close, 1450);
    return () => clearTimeout(timer);
  }, [close]);
  return (
    <Animated.View
      entering={FadeIn.duration(100)}
      exiting={FadeOut.duration(150)}
      pointerEvents='none'
      style={{
        position: 'absolute',
        left: 49,
        right: 4,
        borderRadius: 12,
        padding: 8,
        backgroundColor: colors.surfaceSolid,
        borderWidth: 1,
        borderColor: colors.primaryBorder,
      }}
    >
      <Txt weight='600' size={14}>
        {t(SET_TYPE_LABELS[type])}
      </Txt>
      <Txt tone='muted' size={12}>
        {t(SET_TYPE_NOTES[type])}
      </Txt>
    </Animated.View>
  );
}
