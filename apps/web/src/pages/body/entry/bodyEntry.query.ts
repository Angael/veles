import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { addBodyEntry, deleteBodyDay, updateBodyEntry } from './bodyEntry.api';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** Errors are shown inline by the add form so picked files survive a retry. */
export function useAddBodyEntryMutation() {
  const addBodyEntryFn = useServerFn(addBodyEntry);
  return useMutation({ mutationFn: addBodyEntryFn });
}

/** Errors are shown inline by the edit form so picked files survive a retry. */
export function useUpdateBodyEntryMutation() {
  const updateBodyEntryFn = useServerFn(updateBodyEntry);
  return useMutation({ mutationFn: updateBodyEntryFn });
}

export function useDeleteBodyDayMutation() {
  const { t } = useI18n();
  const deleteBodyDayFn = useServerFn(deleteBodyDay);

  return useMutation({
    meta: {
      error: {
        message: t({
          en: 'The day was not deleted. Please try again.',
          pl: 'Dzień nie został usunięty. Spróbuj ponownie.',
        }),
        title: t({ en: 'Could not delete the day', pl: 'Nie udało się usunąć dnia' }),
      },
      success: { title: t({ en: 'Day deleted', pl: 'Usunięto dzień' }) },
    },
    mutationFn: deleteBodyDayFn,
  });
}
