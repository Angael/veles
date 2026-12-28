import { View } from 'react-native';
import {
  SET_BADGE,
  SET_TYPE_LABELS,
  type SetType,
  workingSetNumbers,
} from '@/pages/workouts/metrics';
import { colors } from '../theme';
import { t } from '../i18n';
import { Txt } from '../ui/Txt';

const tones = {
  normal: colors.muted,
  warmup: colors.warning,
  failure: colors.danger,
  drop: colors.accent,
};

export function Badge({
  type,
  number,
  large = false,
}: {
  type: SetType;
  number: number;
  large?: boolean;
}) {
  const size = large ? 34 : 25;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
        backgroundColor: type === 'failure' ? colors.dangerSurface : colors.surfaceRaised,
      }}
    >
      <Txt
        accessibilityLabel={t(SET_TYPE_LABELS[type])}
        weight='600'
        size={large ? 15 : 13}
        style={{ color: tones[type] }}
      >
        {type === 'normal' ? number : t(SET_BADGE[type])}
      </Txt>
    </View>
  );
}
export function SetBadges({ types }: { types: SetType[] }) {
  const numbers = workingSetNumbers(types.map((type) => ({ type })));
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
      {types.map((type, index) => (
        <Badge key={index} type={type} number={numbers[index] ?? 0} />
      ))}
    </View>
  );
}
