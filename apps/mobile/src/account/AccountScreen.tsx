import { useQueryClient } from '@tanstack/react-query';
import { sessionUserQueryOptions } from '../api/user.query';
import { t } from '../i18n';
import { Screen } from '../ui/Screen';
import { useRefresh } from '../ui/useRefresh';
import { AgentAccessCard } from './AgentAccessCard';
import { agentKeysQueryOptions, agentPermissionsQueryOptions } from './agents.query';
import { connectionsQueryOptions, sharingQueryOptions } from './friends.query';
import { FriendsCard } from './FriendsCard';
import { LanguageCard } from './LanguageCard';
import { NutritionSettingsCard } from './NutritionSettingsCard';
import { ProfileCard } from './ProfileCard';

const queries = [
  sessionUserQueryOptions,
  connectionsQueryOptions,
  sharingQueryOptions,
  agentKeysQueryOptions,
  agentPermissionsQueryOptions,
];

/** Profile, language, friends, sharing, and access for AI agents. */
export function AccountScreen() {
  const client = useQueryClient();
  const refresh = useRefresh(() =>
    Promise.all(queries.map(({ queryKey }) => client.invalidateQueries({ queryKey }))),
  );

  return (
    <Screen {...refresh} title={t({ en: 'Account', pl: 'Konto' })}>
      <ProfileCard />
      <LanguageCard />
      <NutritionSettingsCard />
      <FriendsCard />
      <AgentAccessCard />
    </Screen>
  );
}
