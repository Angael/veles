import type { AgentFeature } from '@/lib/agentAccess';
import { queryOptions, useMutation } from '@tanstack/react-query';
import { authRequest } from '../api/authRequest';
import { callApi } from '../api/callApi';
import { t } from '../i18n';

/** Without the secret: the server shows it only once, when the key is made. */
type AgentKey = {
  createdAt: string;
  id: string;
  lastRequest: string | null;
  name: string | null;
  /** First characters, to tell keys apart. */
  start: string | null;
};

export const agentKeysQueryOptions = queryOptions({
  queryFn: async () => {
    const { apiKeys } = (await authRequest('/api-key/list')) as { apiKeys: AgentKey[] };
    return apiKeys.map(({ createdAt, id, lastRequest, name, start }) => ({
      createdAt,
      id,
      lastRequest,
      name,
      start,
    }));
  },
  queryKey: ['agent-keys'],
});

/** Returns the secret key. It must not go to a query, because queries are saved on the phone. */
export function useCreateAgentKeyMutation() {
  return useMutation({
    gcTime: 0,
    meta: { invalidate: [agentKeysQueryOptions.queryKey] },
    mutationFn: async (name: string) => {
      const { key } = (await authRequest('/api-key/create', { name })) as { key: string };
      return key;
    },
  });
}

export function useRevokeAgentKeyMutation() {
  return useMutation({
    meta: {
      error: t({
        en: 'Could not revoke the key, so it still works',
        pl: 'Nie udało się unieważnić klucza, więc nadal działa',
      }),
      invalidate: [agentKeysQueryOptions.queryKey],
      success: t({ en: 'Key revoked', pl: 'Unieważniono klucz' }),
    },
    mutationFn: (keyId: string) => authRequest('/api-key/delete', { keyId }),
    onSuccess: (_data, keyId, _context, { client }) => {
      client.setQueryData(agentKeysQueryOptions.queryKey, (keys) =>
        keys?.filter((key) => key.id !== keyId),
      );
    },
  });
}

export const agentPermissionsQueryOptions = queryOptions({
  queryFn: () => callApi('getAgentPermissions', undefined),
  queryKey: ['agent-permissions'],
});

export type AgentAccess = 'read' | 'write';
type PermissionChange = { access: AgentAccess; enabled: boolean; feature: AgentFeature | 'all' };

/** Write needs read, as on the server: granting write also grants read, and the other way round. */
function change(
  current: { read: boolean; write: boolean },
  { access, enabled }: Pick<PermissionChange, 'access' | 'enabled'>,
) {
  if (access === 'read')
    return enabled ? { ...current, read: true } : { read: false, write: false };
  return enabled ? { read: true, write: true } : { ...current, write: false };
}

/** Changes one feature or all of them. The switches move at once. */
export function useChangePermissionMutation() {
  return useMutation({
    meta: {
      error: t({ en: 'Could not save AI permissions', pl: 'Nie udało się zapisać uprawnień AI' }),
      invalidate: [agentPermissionsQueryOptions.queryKey],
    },
    mutationFn: ({ access, enabled, feature }: PermissionChange) =>
      feature === 'all'
        ? callApi('setAllAgentPermissions', { access, enabled })
        : callApi('updateAgentPermission', { access, enabled, feature }),
    onMutate: async ({ access, enabled, feature }, { client }) => {
      await client.cancelQueries({ queryKey: agentPermissionsQueryOptions.queryKey });
      const previous = client.getQueryData(agentPermissionsQueryOptions.queryKey);
      client.setQueryData(agentPermissionsQueryOptions.queryKey, (permissions) => {
        if (!permissions) return permissions;
        const next = { ...permissions };
        for (const name of feature === 'all' ? agentFeatureNames : [feature]) {
          next[name] = change(permissions[name], { access, enabled });
        }
        return next;
      });
      return { previous };
    },
    // Offline there is no refetch, and the switches must never show access that is not saved.
    onError: (_error, _change, result, { client }) => {
      if (result?.previous) {
        client.setQueryData(agentPermissionsQueryOptions.queryKey, result.previous);
      }
    },
    scope: { id: 'agent-permissions' },
  });
}

/** Same names as `apps/web/src/lib/agentAccess.ts`, which needs a library that the app lacks. */
export const agentFeatures = {
  notes: t({ en: 'Notes and shopping lists', pl: 'Notatki i listy zakupów' }),
  weight: t({ en: 'Weight and progress photos', pl: 'Waga i zdjęcia postępów' }),
  body_measurements: t({ en: 'Body measurements', pl: 'Obwody ciała' }),
  workouts: t({ en: 'Workouts', pl: 'Treningi' }),
  recipes: t({ en: 'Recipes', pl: 'Przepisy' }),
  calories: t({ en: 'Food diary', pl: 'Dziennik posiłków' }),
  calorie_goals: t({ en: 'Nutrition goals', pl: 'Cele żywieniowe' }),
  food_products: t({ en: 'Food catalog', pl: 'Katalog produktów' }),
} satisfies Record<AgentFeature, string>;

export const agentFeatureNames = Object.keys(agentFeatures) as AgentFeature[];
