import { Image } from 'expo-image';
import StarIcon from 'lucide-react-native/icons/star';
import UsersIcon from 'lucide-react-native/icons/users';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatWhole, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, radius, space } from '../theme';
import { longPressFeedback } from '../ui/haptics';
import { Txt } from '../ui/Txt';
import type { Recipe } from './recipes.query';

const MAX_DESCRIPTION = 280;

type RecipeCardProps = { onLongPress: (recipe: Recipe) => void; recipe: Recipe };

/** One recipe of the library: up to three photos, name, description, rating, and kcal. */
export const RecipeCard = memo(function RecipeCard({ onLongPress, recipe }: RecipeCardProps) {
  const { description, images, isOwned, name, nutrition, rating } = recipe;
  const hasFooter = rating !== null || nutrition !== null || !isOwned;

  return (
    <Pressable
      accessibilityRole='button'
      android_ripple={{ color: colors.ripple, foreground: true }}
      delayLongPress={350}
      onLongPress={() => {
        longPressFeedback();
        onLongPress(recipe);
      }}
      onPress={() => nav.open('Recipe', { id: recipe.id })}
      style={styles.card}
    >
      {images.length > 0 ? <Photos images={images} /> : null}
      <View style={styles.body}>
        <Txt size={18} style={styles.name} tone='strong' weight='600'>
          {name}
        </Txt>
        {description ? (
          <Txt numberOfLines={3} size={14} tone='muted'>
            {description.slice(0, MAX_DESCRIPTION)}
          </Txt>
        ) : null}
        {hasFooter ? (
          <View style={styles.footer}>
            {isOwned ? null : (
              <UsersIcon
                accessibilityLabel={t({ en: 'Shared by a friend', pl: 'Udostępnia znajomy' })}
                color={colors.success}
                size={16}
              />
            )}
            <View style={styles.fill} />
            {rating === null ? null : (
              <View
                accessibilityLabel={t({ en: `Rating: ${rating} of 5`, pl: `Ocena: ${rating} z 5` })}
                accessible
                style={styles.rating}
              >
                <StarIcon color={colors.accent} fill={colors.accent} size={14} />
                <Txt size={14} style={styles.value} weight='600'>
                  {`${rating}/5`}
                </Txt>
              </View>
            )}
            {nutrition ? (
              <Txt size={14} style={styles.value} weight='600'>
                {`${formatWhole(nutrition.kcal)} kcal`}
              </Txt>
            ) : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
});

/** One large photo, with one or two small ones next to it. */
function Photos({ images }: { images: Recipe['images'] }) {
  const [main, ...rest] = images.slice(0, 3);

  return (
    <View style={styles.photos}>
      {main ? <Photo url={main.url} wide /> : null}
      {rest.length > 0 ? (
        <View style={styles.side}>
          {rest.map((image) => (
            <Photo key={image.id} url={image.url} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Photo({ url, wide = false }: { url: string; wide?: boolean }) {
  return (
    <Image
      contentFit='cover'
      recyclingKey={url}
      source={url}
      style={wide ? styles.main : styles.fill}
      transition={120}
    />
  );
}

const styles = StyleSheet.create({
  body: { gap: 6, padding: space.sm },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  fill: { flex: 1 },
  footer: { alignItems: 'center', flexDirection: 'row', gap: space.sm, marginTop: 2 },
  main: { flex: 2 },
  name: { lineHeight: 25 },
  photos: { backgroundColor: colors.inset, flexDirection: 'row', gap: 1, height: 160 },
  rating: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  side: { flex: 1, gap: 1 },
  value: { color: colors.accent, fontVariant: ['tabular-nums'] },
});
