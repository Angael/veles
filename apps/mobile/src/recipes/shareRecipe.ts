import { Share } from 'react-native';
import { t } from '../i18n';
import { showError } from '../ui/toast';

/** Sends the link to the recipe on the website; friends who see shared recipes can open it. */
export function shareRecipe({ id, name }: { id: string; name: string }) {
  const url = `https://veles.widacki.me/recipes/view/${id}`;
  Share.share({ message: `${name}\n${url}`, title: name }).catch((error: unknown) =>
    showError(t({ en: 'Could not share', pl: 'Nie udało się udostępnić' }), error),
  );
}
