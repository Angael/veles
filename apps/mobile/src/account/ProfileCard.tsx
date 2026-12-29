import { useQuery } from '@tanstack/react-query';
import LogOutIcon from 'lucide-react-native/icons/log-out';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { signOut } from '../api/session';
import { sessionUserQueryOptions } from '../api/user.query';
import { t } from '../i18n';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { confirm } from '../ui/confirm';
import { Txt } from '../ui/Txt';
import { Avatar } from './Avatar';

/** Who is signed in, and signing out. */
export function ProfileCard() {
  const { data: user } = useQuery(sessionUserQueryOptions);
  const [leaving, setLeaving] = useState(false);

  async function confirmSignOut() {
    const ok = await confirm({
      action: t({ en: 'Sign out', pl: 'Wyloguj' }),
      message: t({
        en: 'Saved data is removed from this phone. The diary will ask for its passphrase.',
        pl: 'Zapisane dane znikną z tego telefonu. Dziennik poprosi o hasło.',
      }),
      title: t({ en: 'Sign out of Veles?', pl: 'Wylogować się z Veles?' }),
    });
    if (!ok) return;
    setLeaving(true);
    await signOut().finally(() => setLeaving(false));
  }

  return (
    <Card style={styles.card}>
      <Avatar image={user?.image} name={user?.name ?? ''} size={56} />
      <View style={styles.text}>
        <Txt accessibilityRole='header' numberOfLines={1} size={18} tone='strong' weight='600'>
          {user?.name ?? ''}
        </Txt>
        <Txt numberOfLines={1} size={13} tone='muted'>
          {user?.email ?? ''}
        </Txt>
      </View>
      <Btn
        icon={LogOutIcon}
        label={t({ en: 'Sign out', pl: 'Wyloguj' })}
        loading={leaving}
        onPress={() => void confirmSignOut()}
        variant='outline'
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', flexDirection: 'row' },
  text: { flex: 1, gap: 2 },
});
