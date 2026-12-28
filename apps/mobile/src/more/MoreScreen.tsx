import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import CookingPotIcon from 'lucide-react-native/icons/cooking-pot';
import DumbbellIcon from 'lucide-react-native/icons/dumbbell';
import LogOutIcon from 'lucide-react-native/icons/log-out';
import NotebookPenIcon from 'lucide-react-native/icons/notebook-pen';
import UserCogIcon from 'lucide-react-native/icons/user-cog';
import { StyleSheet, View } from 'react-native';
import { API_URL } from '../api/config';
import { signOut } from '../api/session';
import { sessionUserQueryOptions, useSetShowExtraNutrientsMutation } from '../api/user.query';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { confirm } from '../ui/confirm';
import { Screen } from '../ui/Screen';
import { Toggle } from '../ui/Toggle';
import { Txt } from '../ui/Txt';
import { UpdateBanner } from '../ui/UpdateBanner';
import { useRefresh } from '../ui/useRefresh';
import { VersionInfo } from '../ui/VersionInfo';
import { LinkRow } from './LinkRow';
import { WidgetsCard } from './WidgetsCard';

/** Account, settings, home screen widgets, and the parts of Veles that are still only online. */
export function MoreScreen() {
  const { data: user, refetch } = useQuery(sessionUserQueryOptions);
  const refresh = useRefresh(refetch);
  const setShowExtras = useSetShowExtraNutrientsMutation();
  const extrasLabel = t({
    en: 'Show salt, saturated fat, and fiber',
    pl: 'Pokazuj sól, tłuszcze nasycone i błonnik',
  });

  async function confirmSignOut() {
    const ok = await confirm({
      action: t({ en: 'Sign out', pl: 'Wyloguj' }),
      title: t({ en: 'Sign out of Veles?', pl: 'Wylogować się z Veles?' }),
    });
    if (ok) await signOut();
  }

  return (
    <Screen {...refresh} kind='section' title={t({ en: 'More', pl: 'Więcej' })}>
      <UpdateBanner />
      <Card style={styles.account}>
        <View style={styles.avatar}>
          <Txt size={18} tone='strong' weight='600'>
            {initials(user?.name ?? '')}
          </Txt>
          {user?.image ? (
            <Image contentFit='cover' source={user.image} style={StyleSheet.absoluteFill} />
          ) : null}
        </View>
        <View style={styles.name}>
          <Txt numberOfLines={1} size={17} tone='strong' weight='600'>
            {user?.name ?? ''}
          </Txt>
          <Txt numberOfLines={1} size={13} tone='muted'>
            {user?.email ?? ''}
          </Txt>
        </View>
        <Btn
          icon={LogOutIcon}
          label={t({ en: 'Sign out', pl: 'Wyloguj' })}
          onPress={() => void confirmSignOut()}
          variant='outline'
        />
      </Card>
      <WidgetsCard />
      <Card title={t({ en: 'Calories', pl: 'Kalorie' })}>
        <View style={styles.setting}>
          <Txt style={styles.name}>{extrasLabel}</Txt>
          <Toggle
            label={extrasLabel}
            onChange={(checked) => setShowExtras.mutate(checked)}
            value={user?.showExtraNutrients ?? true}
          />
        </View>
      </Card>
      <Card title={t({ en: 'On the website', pl: 'Na stronie Veles' })}>
        <LinkRow
          description={t({ en: 'Training sessions and sets', pl: 'Sesje treningowe i serie' })}
          icon={DumbbellIcon}
          label={t({ en: 'Workouts', pl: 'Treningi' })}
          url={`${API_URL}/workouts`}
        />
        <LinkRow
          description={t({ en: 'Saved meals and ingredients', pl: 'Zapisane dania i składniki' })}
          icon={CookingPotIcon}
          label={t({ en: 'Recipes', pl: 'Przepisy' })}
          url={`${API_URL}/recipes`}
        />
        <LinkRow
          description={t({ en: 'Private, encrypted journal', pl: 'Prywatny, szyfrowany dziennik' })}
          icon={NotebookPenIcon}
          label={t({ en: 'Diary', pl: 'Dziennik' })}
          url={`${API_URL}/diary`}
        />
        <LinkRow
          description={t({ en: 'Friends, data, and access', pl: 'Znajomi, dane i dostęp' })}
          icon={UserCogIcon}
          label={t({ en: 'Account', pl: 'Konto' })}
          url={`${API_URL}/account`}
        />
      </Card>
      <VersionInfo />
    </Screen>
  );
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

const styles = StyleSheet.create({
  account: { alignItems: 'center', flexDirection: 'row' },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderRadius: radius.pill,
    height: 48,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 48,
  },
  name: { flex: 1 },
  setting: { alignItems: 'center', flexDirection: 'row', gap: space.sm },
});
