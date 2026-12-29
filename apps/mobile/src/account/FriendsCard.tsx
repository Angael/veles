import { useQuery } from '@tanstack/react-query';
import CheckIcon from 'lucide-react-native/icons/check';
import RefreshCwIcon from 'lucide-react-native/icons/refresh-cw';
import UserMinusIcon from 'lucide-react-native/icons/user-minus';
import XIcon from 'lucide-react-native/icons/x';
import { ActivityIndicator } from 'react-native';
import type { ApiOutput } from '../api/callApi';
import { t } from '../i18n';
import { colors } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { confirm } from '../ui/confirm';
import { showError, showToast } from '../ui/toast';
import { Txt } from '../ui/Txt';
import { FriendRow } from './FriendRow';
import {
  connectionsQueryOptions,
  useAcceptInvitationMutation,
  useDisconnectMutation,
  useRemoveInvitationMutation,
  useSendInvitationMutation,
} from './friends.query';
import { InviteForm } from './InviteForm';
import { SharingSettings } from './SharingSettings';

/** Invitations, friends, and what they can see. */
export function FriendsCard() {
  const { data, error, refetch } = useQuery(connectionsQueryOptions);
  const isEmpty =
    data && data.connections.length + data.incoming.length + data.outgoing.length === 0;

  return (
    <Card title={t({ en: 'Friends', pl: 'Znajomi' })}>
      <InviteForm />
      {data ? <People {...data} /> : null}
      {isEmpty ? (
        <Txt size={14} tone='muted'>
          {t({
            en: 'No friends or pending invitations yet.',
            pl: 'Nie masz jeszcze znajomych ani oczekujących zaproszeń.',
          })}
        </Txt>
      ) : null}
      {!data && !error ? <ActivityIndicator color={colors.accent} /> : null}
      {!data && error ? (
        <>
          <Txt size={14} tone='danger'>
            {error.message}
          </Txt>
          <Btn onPress={() => void refetch()} size='sm' variant='outline'>
            {t({ en: 'Try again', pl: 'Spróbuj ponownie' })}
          </Btn>
        </>
      ) : null}
      <SharingSettings />
    </Card>
  );
}

function People({ connections, incoming, outgoing }: ApiOutput<'getConnections'>) {
  const send = useSendInvitationMutation();
  const accept = useAcceptInvitationMutation();
  const remove = useRemoveInvitationMutation();
  const disconnect = useDisconnectMutation();

  async function askDisconnect(id: string, name: string) {
    const ok = await confirm({
      action: t({ en: 'Remove', pl: 'Usuń' }),
      message: t({
        en: 'You will stop seeing what you share with each other.',
        pl: 'Przestaniecie widzieć to, co sobie udostępniacie.',
      }),
      title: t({ en: `Remove ${name} as a friend?`, pl: `Usunąć ze znajomych: ${name}?` }),
    });
    if (ok) disconnect.mutate(id);
  }

  function resend(email: string) {
    const failed = t({ en: 'Could not send the email', pl: 'Nie udało się wysłać e-maila' });
    send.mutate(email, {
      onError: (error) => showError(failed, error),
      onSuccess: ({ delivered }) =>
        delivered
          ? showToast(t({ en: 'Invitation sent again', pl: 'Zaproszenie wysłane ponownie' }))
          : showError(failed),
    });
  }

  return (
    <>
      {incoming.map(({ id, inviterEmail, inviterImage, inviterName }) => (
        <FriendRow
          actions={
            <>
              <Btn
                icon={XIcon}
                label={t({
                  en: `Decline invitation from ${inviterName}`,
                  pl: `Odrzuć zaproszenie od: ${inviterName}`,
                })}
                onPress={() => remove.mutate(id)}
                variant='ghostDanger'
              />
              <Btn
                icon={CheckIcon}
                label={t({
                  en: `Accept invitation from ${inviterName}`,
                  pl: `Przyjmij zaproszenie od: ${inviterName}`,
                })}
                loading={accept.isPending && accept.variables === id}
                onPress={() => accept.mutate(id)}
              />
            </>
          }
          detail={`${t({ en: 'Invited you', pl: 'Zaprasza Cię' })}\n${inviterEmail}`}
          image={inviterImage}
          key={id}
          name={inviterName}
        />
      ))}
      {connections.map(({ email, id, image, name }) => (
        <FriendRow
          actions={
            <Btn
              icon={UserMinusIcon}
              label={t({ en: `Remove ${name} as a friend`, pl: `Usuń ze znajomych: ${name}` })}
              onPress={() => void askDisconnect(id, name)}
              variant='ghostDanger'
            />
          }
          detail={email}
          image={image}
          key={id}
          name={name}
        />
      ))}
      {outgoing.map(({ deliveryFailed, id, recipientEmail }) => (
        <FriendRow
          actions={
            <>
              <Btn
                icon={RefreshCwIcon}
                label={t({
                  en: `Resend invitation to ${recipientEmail}`,
                  pl: `Wyślij ponownie zaproszenie do: ${recipientEmail}`,
                })}
                loading={send.isPending && send.variables === recipientEmail}
                onPress={() => resend(recipientEmail)}
                variant='ghost'
              />
              <Btn
                icon={XIcon}
                label={t({
                  en: `Revoke invitation to ${recipientEmail}`,
                  pl: `Cofnij zaproszenie do: ${recipientEmail}`,
                })}
                onPress={() => remove.mutate(id)}
                variant='ghostDanger'
              />
            </>
          }
          detail={
            deliveryFailed
              ? t({ en: 'Email delivery failed', pl: 'Nie udało się wysłać e-maila' })
              : t({ en: 'Invitation sent', pl: 'Zaproszenie wysłane' })
          }
          key={id}
          name={recipientEmail}
        />
      ))}
    </>
  );
}
