import { useRouter } from '@tanstack/react-router';
import { Trash2Icon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { useI18n } from '@/lib/i18n/I18nProvider';
import css from '../WeightForms.module.css';
import { useDeleteBodyDayMutation } from './bodyEntry.query';
import { confirmDayDelete } from './bodyEntryForm';

type DeleteBodyDayButtonProps = {
  date: string;
  /** Clears the unsaved-changes guard before leaving the deleted day. */
  onDeleted: () => void;
};

/** Deletes the whole day after a confirm, then returns to the overview. */
export function DeleteBodyDayButton({ date, onDeleted }: DeleteBodyDayButtonProps) {
  const { t } = useI18n();
  const router = useRouter();
  const mutation = useDeleteBodyDayMutation();

  async function deleteDay() {
    if (!confirmDayDelete(t)) {
      return;
    }

    try {
      await mutation.mutateAsync({ data: { date } });
    } catch {
      return;
    }

    onDeleted();
    await router
      .navigate({ replace: true, to: '/body' })
      .then(() => router.invalidate())
      .catch(() => undefined);
  }

  return (
    <Btn
      className={css.deleteDay}
      icon={<Trash2Icon aria-hidden='true' size={16} strokeWidth={1.9} />}
      loading={mutation.isPending}
      onClick={() => void deleteDay()}
      radius='pill'
      size='sm'
      type='button'
      variant='ghostDanger'
    >
      {t({ en: 'Delete day', pl: 'Usuń dzień' })}
    </Btn>
  );
}
