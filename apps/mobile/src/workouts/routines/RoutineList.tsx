import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { RoutineSummary } from '@/pages/workouts/routines/routines.api';
import { SHORT_DAY } from '@/pages/workouts/metrics';
import { formatDate, t } from '../../i18n';
import { nav } from '../../navigation/navigation';
import { colors } from '../../theme';
import { Btn } from '../../ui/Btn';
import { Card } from '../../ui/Card';
import { longPressFeedback } from '../../ui/haptics';
import { Txt } from '../../ui/Txt';
import { RoutineMenu } from './RoutineMenu';

export function lastUsed(date: string | null) {
  if (!date) return t({ en: 'Not done yet', pl: 'Jeszcze nie wykonany' });
  const day = formatDate(date, SHORT_DAY);
  return t({ en: `Last done ${day}`, pl: `Ostatnio ${day}` });
}

export function RoutineList({ routines }: { routines: RoutineSummary[] }) {
  const [expanded, setExpanded] = useState(false);
  const [menu, setMenu] = useState<RoutineSummary | null>(null);
  const active = routines.filter((plan) => !plan.archived);
  const archived = routines.filter((plan) => plan.archived);
  const card = (plan: RoutineSummary) => (
    <Pressable
      key={plan.id}
      onLongPress={() => {
        longPressFeedback();
        setMenu(plan);
      }}
      onPress={() => nav.open('Routine', { id: plan.id })}
      android_ripple={{ color: colors.ripple }}
    >
      <Card title={plan.name} style={{ opacity: plan.archived ? 0.7 : 1, gap: 8 }}>
        {plan.description ? (
          <Txt tone='muted' size={14} numberOfLines={2}>
            {plan.description}
          </Txt>
        ) : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
          {plan.exerciseNames.slice(0, 6).map((name, index) => (
            <Txt
              key={index}
              size={13}
              numberOfLines={1}
              style={{
                backgroundColor: colors.inset,
                paddingHorizontal: 9,
                paddingVertical: 4,
                borderRadius: 12,
              }}
            >
              {name}
            </Txt>
          ))}
          {plan.exerciseNames.length > 6 ? <Txt>+{plan.exerciseNames.length - 6}</Txt> : null}
        </View>
        <Txt tone='muted' size={13}>
          {lastUsed(plan.lastUsed)}
        </Txt>
      </Card>
    </Pressable>
  );
  return (
    <View style={{ gap: 10 }}>
      <Txt weight='600' size={19} tone='strong'>
        {t({ en: 'Routines', pl: 'Plany' })}
      </Txt>
      {active.length ? (
        active.map(card)
      ) : (
        <Txt tone='muted'>
          {archived.length
            ? t({
                en: 'All routines are archived. Restore one below.',
                pl: 'Wszystkie plany są w archiwum. Przywróć jeden poniżej.',
              })
            : t({
                en: 'Use the ⋯ menu in a workout to save it as a routine.',
                pl: 'W menu ⋯ treningu możesz zapisać go jako plan.',
              })}
        </Txt>
      )}
      {archived.length ? (
        <Btn
          variant='ghost'
          onPress={() => setExpanded(!expanded)}
        >{`${expanded ? '▾' : '▸'} ${t({ en: 'Archived', pl: 'Archiwum' })} (${archived.length})`}</Btn>
      ) : null}
      {expanded ? archived.map(card) : null}
      {menu ? <RoutineMenu plan={menu} close={() => setMenu(null)} /> : null}
    </View>
  );
}
