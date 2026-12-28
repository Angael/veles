import { useNavigation } from '@react-navigation/native';
import { useEffect, useRef } from 'react';
import { t } from '../i18n';
import { confirm } from './confirm';

/** Asks before leaving a form with unsaved changes. Call `markSaved()` right before leaving. */
export function useDiscardGuard({ onDiscard }: { onDiscard?: () => void } = {}) {
  const navigation = useNavigation();
  const dirty = useRef(false);
  const latestDiscard = useRef(onDiscard);
  latestDiscard.current = onDiscard;

  useEffect(
    () =>
      navigation.addListener('beforeRemove', (event) => {
        if (!dirty.current) return;
        event.preventDefault();
        void confirm({
          action: t({ en: 'Discard', pl: 'Odrzuć' }),
          message: t({ en: 'Your changes will be lost.', pl: 'Zmiany zostaną utracone.' }),
          title: t({ en: 'Leave without saving?', pl: 'Wyjść bez zapisania?' }),
        }).then((leave) => {
          if (!leave) return;
          dirty.current = false;
          latestDiscard.current?.();
          navigation.dispatch(event.data.action);
        });
      }),
    [navigation],
  );

  return {
    markDirty: () => {
      dirty.current = true;
    },
    markSaved: () => {
      dirty.current = false;
    },
  };
}
