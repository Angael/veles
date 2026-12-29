import { useQuery } from '@tanstack/react-query';
import ChevronDownIcon from 'lucide-react-native/icons/chevron-down';
import PlusIcon from 'lucide-react-native/icons/plus';
import ShieldCheckIcon from 'lucide-react-native/icons/shield-check';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { sessionUserQueryOptions } from '../api/user.query';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Txt } from '../ui/Txt';
import { AgentKeyList } from './AgentKeyList';
import { AgentPermissions } from './AgentPermissions';
import { agentFeatureNames, agentPermissionsQueryOptions } from './agents.query';
import { CreateAgentKeySheet } from './CreateAgentKeySheet';

/** Keys for AI assistants and what they may read or change. */
export function AgentAccessCard() {
  const { data: user } = useQuery(sessionUserQueryOptions);
  const [creating, setCreating] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const summary = usePermissionSummary();
  const chevron = useAnimatedStyle(() => ({
    transform: [{ rotate: withTiming(expanded ? '180deg' : '0deg', { duration: 180 }) }],
  }));

  return (
    <Card title={t({ en: 'AI Agent access', pl: 'Dostęp dla agentów AI' })}>
      <Txt size={14} tone='muted'>
        {t({
          en: 'Let an AI assistant like Vel read or update your Veles data. Give each agent its own key. Keys do not expire; revoke one to cut off access.',
          pl: 'Pozwól asystentowi AI, takiemu jak Vel, odczytywać lub zmieniać Twoje dane w Veles. Daj każdemu agentowi osobny klucz. Klucze nie wygasają; unieważnij klucz, aby odciąć dostęp.',
        })}
      </Txt>
      <AgentKeyList />
      <Btn icon={PlusIcon} onPress={() => setCreating(true)}>
        {t({ en: 'New key', pl: 'Nowy klucz' })}
      </Btn>
      <Pressable
        accessibilityRole='button'
        accessibilityState={{ expanded }}
        android_ripple={{ color: colors.ripple, foreground: true }}
        onPress={() => setExpanded(!expanded)}
        style={styles.disclosure}
      >
        <ShieldCheckIcon color={colors.accent} size={20} strokeWidth={1.9} />
        <View style={styles.text}>
          <Txt tone='strong' weight='500'>
            {t({ en: 'What AI can access', pl: 'Do czego AI ma dostęp' })}
          </Txt>
          <Txt size={13} tone='muted'>
            {summary}
          </Txt>
        </View>
        <Animated.View style={chevron}>
          <ChevronDownIcon color={colors.muted} size={20} />
        </Animated.View>
      </Pressable>
      {expanded ? (
        <Animated.View entering={FadeIn.duration(200)}>
          <AgentPermissions />
        </Animated.View>
      ) : null}
      <CreateAgentKeySheet
        onClose={() => setCreating(false)}
        open={creating}
        userName={user?.name ?? ''}
      />
    </Card>
  );
}

/** How many features are open, so the closed row still says something useful. */
function usePermissionSummary() {
  const { data: permissions } = useQuery(agentPermissionsQueryOptions);
  if (!permissions) return '…';
  const reads = agentFeatureNames.filter((feature) => permissions[feature].read).length;
  const writes = agentFeatureNames.filter((feature) => permissions[feature].write).length;
  if (reads + writes === 0) return t({ en: 'Nothing shared', pl: 'Nic nie udostępniono' });
  const total = agentFeatureNames.length;
  return t({
    en: `${reads}/${total} read · ${writes} write`,
    pl: `odczyt ${reads}/${total} · zapis ${writes}`,
  });
}

const styles = StyleSheet.create({
  disclosure: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderRadius: radius.sm,
    flexDirection: 'row',
    gap: space.sm,
    minHeight: 60,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingVertical: space.xs,
  },
  text: { flex: 1, gap: 1 },
});
