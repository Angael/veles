import { productCountText } from '@/pages/calories/calorieHelpers';
import { useQuery } from '@tanstack/react-query';
import CheckIcon from 'lucide-react-native/icons/check';
import XIcon from 'lucide-react-native/icons/x';
import { StyleSheet, View } from 'react-native';
import { formatDate, formatWhole, t } from '../i18n';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { showToast } from '../ui/toast';
import { Txt } from '../ui/Txt';
import { FoodRow } from './FoodRow';
import {
  receivedSharesQueryOptions,
  useAcceptShareMutation,
  useDeclineShareMutation,
} from './shares.query';

/** Products a friend sent; accepting adds them to the day the friend chose. */
export function ReceivedShares() {
  const { data = [] } = useQuery(receivedSharesQueryOptions);
  const accept = useAcceptShareMutation();
  const decline = useDeclineShareMutation();

  return data.map((share) => {
    const count = share.items.length;
    const day = formatDate(share.date, { day: 'numeric', month: 'short', weekday: 'short' });
    const accepting = accept.isPending && accept.variables === share.id;
    const declining = decline.isPending && decline.variables === share.id;

    return (
      <Card key={share.id} style={styles.card}>
        <View style={styles.heading}>
          <Txt size={16} tone='strong' weight='600'>
            {t({
              en: `${share.senderName} shared ${count === 1 ? 'a product' : `${count} products`} with you`,
              pl: `${share.senderName} udostępnia Ci ${t(productCountText(count))}`,
            })}
          </Txt>
          <Txt size={14} tone='muted'>
            {t({ en: `For ${day}`, pl: `Na dzień: ${day}` })}
          </Txt>
        </View>
        {share.items.map((item) => (
          <FoodRow
            carbs={item.carbs}
            category={item.category}
            extras={item}
            fat={item.fat}
            imageUrl={item.imageUrl}
            kcal={item.kcal}
            key={item.id}
            meta={
              item.grams === null
                ? t({ en: 'Custom entry', pl: 'Własny wpis' })
                : `${formatWhole(item.grams)} g`
            }
            name={item.name}
            protein={item.protein}
          />
        ))}
        <View style={styles.actions}>
          <Btn
            disabled={accepting}
            icon={XIcon}
            loading={declining}
            onPress={() => decline.mutate(share.id)}
            style={styles.action}
            variant='danger'
          >
            {t({ en: 'Decline', pl: 'Odrzuć' })}
          </Btn>
          <Btn
            disabled={declining}
            icon={CheckIcon}
            loading={accepting}
            onPress={() =>
              accept.mutate(share.id, {
                onSuccess: () => showToast(t({ en: `Added to ${day}`, pl: `Dodano: ${day}` })),
              })
            }
            style={styles.action}
          >
            {t({ en: 'Add', pl: 'Dodaj' })}
          </Btn>
        </View>
      </Card>
    );
  });
}

const styles = StyleSheet.create({
  action: { flex: 1 },
  actions: { flexDirection: 'row', gap: space.sm, padding: space.sm },
  card: {
    backgroundColor: colors.primarySurface,
    borderColor: colors.primaryBorder,
    gap: 0,
    padding: 0,
  },
  heading: { gap: 2, padding: space.sm },
});
