import { useState } from 'react';
import { Pressable, View } from 'react-native';
import CheckIcon from 'lucide-react-native/icons/check';
import type { SuggestedExercise } from '@/pages/workouts/session/finishSuggestions';
import type { WorkoutSessionData } from '@/pages/workouts/workouts.server';
import { t } from '../../i18n';
import { colors } from '../../theme';
import { Btn } from '../../ui/Btn';
import { Sheet } from '../../ui/Sheet';
import { tick } from '../../ui/haptics';
import { Txt } from '../../ui/Txt';
import { describe } from '../display';
import { Badge } from '../SetBadges';
type Props = {
  session: WorkoutSessionData;
  groups: SuggestedExercise[];
  pending: boolean;
  submit: (ids: string[]) => void;
  close: () => void;
};
export function Suggestions({ groups, session, pending, submit, close }: Props) {
  const [chosen, setChosen] = useState(new Set<string>());
  const all = groups.flatMap((group) => group.sets.map((set) => set.id));
  function option(ids: string[], label: string, badge?: React.ReactNode) {
    const checked = ids.every((id) => chosen.has(id));
    function toggle() {
      tick();
      const next = new Set(chosen);
      for (const id of ids) {
        if (checked) next.delete(id);
        else next.add(id);
      }
      setChosen(next);
    }
    return (
      <Pressable
        onPress={toggle}
        accessibilityRole='checkbox'
        accessibilityState={{ checked }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          minHeight: 46,
          paddingLeft: badge ? 16 : 0,
        }}
      >
        <View
          style={{
            borderRadius: 7,
            width: 24,
            height: 24,
            borderColor: colors.borderStrong,
            borderWidth: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: checked ? colors.primaryStrong : colors.inset,
          }}
        >
          {checked ? <CheckIcon size={18} color='white' /> : null}
        </View>
        {badge}
        <Txt weight={badge ? '400' : '600'} style={{ flex: 1 }}>
          {label}
        </Txt>
      </Pressable>
    );
  }
  return (
    <Sheet
      open
      onClose={() => {
        if (!pending) close();
      }}
      title={t({ en: 'Unticked sets', pl: 'Nieodhaczone serie' })}
    >
      <Txt tone='muted'>
        {t({ en: 'Select the sets you completed.', pl: 'Zaznacz wykonane serie.' })}
      </Txt>
      {option(all, t({ en: 'Select all', pl: 'Zaznacz wszystkie' }))}
      {groups.map((group) => {
        const slot = session.slots.find((item) => item.id === group.id);
        if (!slot) return null;
        return (
          <View key={group.id}>
            {option(
              group.sets.map((set) => set.id),
              group.name,
            )}
            {group.sets.map((set) => (
              <View key={set.id}>
                {option(
                  [set.id],
                  describe(set.filled, slot.measure),
                  <Badge type={set.type} number={set.number} />,
                )}
              </View>
            ))}
          </View>
        );
      })}
      <Btn loading={pending} onPress={() => submit([...chosen])}>
        {t({ en: 'Finish workout', pl: 'Zakończ trening' })}
      </Btn>
    </Sheet>
  );
}
