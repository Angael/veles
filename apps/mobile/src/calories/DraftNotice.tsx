import PackageOpenIcon from 'lucide-react-native/icons/package-open';
import XIcon from 'lucide-react-native/icons/x';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { confirm } from '../ui/confirm';
import { Txt } from '../ui/Txt';
import { deleteFoodDraft, useFoodDraft } from './foodDraft';

/** Way back to a product that Android interrupted or that could not be sent. */
export function DraftNotice() {
  const draft = useFoodDraft();
  if (!draft) return null;
  const photoCount = draft.photoScan?.photos.length ?? 0;
  const details = [
    draft.manual?.name,
    photoCount > 0 ? t({ en: `Photos: ${photoCount}`, pl: `Zdjęcia: ${photoCount}` }) : null,
    draft.photoScan?.barcode || draft.manual?.barcode,
  ]
    .filter(Boolean)
    .join(' · ');

  async function discard(id: string) {
    const ok = await confirm({
      action: t({ en: 'Delete', pl: 'Usuń' }),
      title: t({ en: 'Delete the unfinished product?', pl: 'Usunąć niedokończony produkt?' }),
    });
    if (ok) deleteFoodDraft(id);
  }

  return (
    <Card style={styles.card}>
      <PackageOpenIcon color={colors.accent} size={22} />
      <View style={styles.text}>
        <Txt tone='strong' weight='600'>
          {t({ en: 'Unfinished product', pl: 'Niedokończony produkt' })}
        </Txt>
        {details ? (
          <Txt numberOfLines={1} size={13} tone='muted'>
            {details}
          </Txt>
        ) : null}
      </View>
      <Btn
        onPress={() => nav.open('CreateFood', { date: draft.date, log: draft.log })}
        size='sm'
        variant='outline'
      >
        {t({ en: 'Continue', pl: 'Dokończ' })}
      </Btn>
      <Btn
        icon={XIcon}
        label={t({ en: 'Delete', pl: 'Usuń' })}
        onPress={() => void discard(draft.id)}
        size='sm'
        variant='ghost'
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', flexDirection: 'row', gap: space.xs, padding: space.sm },
  text: { flex: 1, gap: 1 },
});
