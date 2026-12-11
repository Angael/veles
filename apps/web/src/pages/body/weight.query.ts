import { useMutation } from '@tanstack/react-query';
import { saveWeights } from './weight.api';
import { useI18n } from '@/lib/i18n/I18nProvider';

export function useSaveWeightsMutation() {
  const { t } = useI18n();

  return useMutation({
    meta: {
      error: {
        message: t({
          en: 'Your entries were not imported. Please try again.',
          pl: 'Wpisy nie zostały zaimportowane. Spróbuj ponownie.',
        }),
        title: t({ en: 'Could not import weights', pl: 'Nie udało się zaimportować wag' }),
      },
    },
    mutationFn: saveWeights,
  });
}
