import type { SharingSetting } from '@/pages/account/sharing-settings.api';
import { queryOptions, useMutation } from '@tanstack/react-query';
import { callApi } from '../api/callApi';
import { t } from '../i18n';

export const connectionsQueryOptions = queryOptions({
  queryFn: () => callApi('getConnections', undefined),
  queryKey: ['connections'],
});

/** Friends can share food, recipes, and notes, so other lists change with them. */
const changedByFriends = [connectionsQueryOptions.queryKey, ['recipes'], ['notes']];

/** Sends or renews an invitation. The server also sends an email. */
export function useSendInvitationMutation() {
  return useMutation({
    meta: { invalidate: [connectionsQueryOptions.queryKey] },
    mutationFn: (email: string) => callApi('sendConnectionInvitation', { email }),
  });
}

export function useAcceptInvitationMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not accept the invitation', pl: 'Nie udało się przyjąć zaproszenia' }),
      invalidate: changedByFriends,
      success: t({ en: 'You are now friends', pl: 'Jesteście teraz znajomymi' }),
    },
    mutationFn: (id: string) => callApi('acceptConnectionInvitation', { id }),
  });
}

/** Declines a received invitation or takes back a sent one; it leaves the list at once. */
export function useRemoveInvitationMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not remove the invitation', pl: 'Nie udało się usunąć zaproszenia' }),
      invalidate: [connectionsQueryOptions.queryKey],
    },
    mutationFn: (id: string) => callApi('removeConnectionInvitation', { id }),
    onMutate: async (id, { client }) => {
      await client.cancelQueries({ queryKey: connectionsQueryOptions.queryKey });
      client.setQueryData(
        connectionsQueryOptions.queryKey,
        (data) =>
          data && {
            ...data,
            incoming: data.incoming.filter((invite) => invite.id !== id),
            outgoing: data.outgoing.filter((invite) => invite.id !== id),
          },
      );
    },
  });
}

export function useDisconnectMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not remove the friend', pl: 'Nie udało się usunąć znajomego' }),
      invalidate: changedByFriends,
    },
    mutationFn: (userId: string) => callApi('disconnectUser', { userId }),
    onMutate: async (userId, { client }) => {
      await client.cancelQueries({ queryKey: connectionsQueryOptions.queryKey });
      client.setQueryData(
        connectionsQueryOptions.queryKey,
        (data) =>
          data && {
            ...data,
            connections: data.connections.filter((friend) => friend.id !== userId),
          },
      );
    },
  });
}

export const sharingQueryOptions = queryOptions({
  queryFn: () => callApi('getSharingSettings', undefined),
  queryKey: ['sharing-settings'],
});

export const sharingKeys = {
  calories: 'shareCalories',
  recipes: 'shareRecipes',
  weight: 'shareWeight',
} as const satisfies Record<SharingSetting, string>;

/** The switch moves at once and goes back if the server refuses. */
export function useUpdateSharingMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not save the setting', pl: 'Nie udało się zapisać ustawienia' }),
      invalidate: [sharingQueryOptions.queryKey],
    },
    mutationFn: (data: { enabled: boolean; setting: SharingSetting }) =>
      callApi('updateSharingSetting', data),
    onMutate: async ({ enabled, setting }, { client }) => {
      await client.cancelQueries({ queryKey: sharingQueryOptions.queryKey });
      client.setQueryData(
        sharingQueryOptions.queryKey,
        (data) => data && { ...data, [sharingKeys[setting]]: enabled },
      );
    },
    // Offline there is no refetch to correct the switch.
    onError: (_error, { enabled, setting }, _result, { client }) => {
      client.setQueryData(
        sharingQueryOptions.queryKey,
        (data) => data && { ...data, [sharingKeys[setting]]: !enabled },
      );
    },
    scope: { id: 'sharing-settings' },
  });
}
