import { Image } from 'expo-image';
import LinkIcon from 'lucide-react-native/icons/link';
import { StyleSheet, View } from 'react-native';
import { FoodIcon } from '../calories/FoodIcon';
import { formatWhole, t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Card } from '../ui/Card';
import { Txt } from '../ui/Txt';
import type { Recipe } from './recipes.query';

type IngredientListProps = { recipe: Recipe; scale: number };

/** Ingredients with their amounts for the picked portions. */
export function IngredientList({ recipe, scale }: IngredientListProps) {
  if (recipe.ingredients.length === 0) return null;

  return (
    <Card title={t({ en: 'Ingredients', pl: 'Składniki' })}>
      <View>
        {recipe.ingredients.map(({ category, grams, id, imageUrl, name, productId }, index) => (
          <View accessible key={id} style={[styles.row, index > 0 ? styles.divider : null]}>
            <View style={styles.media}>
              {imageUrl ? (
                <Image contentFit='cover' source={imageUrl} style={StyleSheet.absoluteFill} />
              ) : (
                <FoodIcon
                  category={category}
                  color={colors.mutedStrong}
                  size={18}
                  strokeWidth={1.7}
                />
              )}
            </View>
            <Txt style={styles.name}>{name}</Txt>
            {productId ? (
              <LinkIcon
                accessibilityLabel={t({ en: 'Linked product', pl: 'Powiązany produkt' })}
                color={colors.accent}
                size={14}
              />
            ) : null}
            {grams === null ? null : (
              <Txt style={styles.grams} tone='strong' weight='600'>
                {`${formatWhole(grams * scale)} g`}
              </Txt>
            )}
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  divider: { borderTopColor: colors.border, borderTopWidth: 1 },
  grams: { fontVariant: ['tabular-nums'], minWidth: 52, textAlign: 'right' },
  media: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderRadius: radius.pill,
    height: 36,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 36,
  },
  name: { flex: 1 },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: space.xs,
    minHeight: 48,
    paddingVertical: 6,
  },
});
