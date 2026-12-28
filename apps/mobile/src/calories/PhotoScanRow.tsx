import type { FoodPhotoScan } from '@/pages/calories/photo-scan/foodPhotoScans.server';
import { photoScanAttemptText, photoScanTitle } from '@/pages/calories/dashboard/photoScanText';
import { Image } from 'expo-image';
import ImageIcon from 'lucide-react-native/icons/image';
import PencilIcon from 'lucide-react-native/icons/pencil';
import RotateCwIcon from 'lucide-react-native/icons/rotate-cw';
import SparklesIcon from 'lucide-react-native/icons/sparkles';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { formatWhole, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Txt } from '../ui/Txt';
import { useDeleteScanMutation, useRetryScanMutation } from './photoScans.query';

const THUMB = 56;

type PhotoScanRowProps = {
  date: string;
  grams: number | null;
  imageUrl: string | null;
  /** Missing while the photos are still being sent. */
  scan?: FoodPhotoScan;
};

/** A product on its way to the diary: a light moves over the photo until the AI is ready. */
export function PhotoScanRow({ date, grams, imageUrl, scan }: PhotoScanRowProps) {
  const failed = scan?.status === 'failed';
  const attempt = photoScanAttemptText(scan);
  const subject =
    grams === null ? t({ en: 'New product', pl: 'Nowy produkt' }) : `${formatWhole(grams)} g`;

  return (
    <Animated.View entering={FadeInUp.duration(300)} style={styles.row}>
      <View style={styles.thumb}>
        {imageUrl ? (
          <Image contentFit='cover' source={imageUrl} style={StyleSheet.absoluteFill} />
        ) : (
          <ImageIcon color={colors.mutedStrong} size={22} />
        )}
        {failed ? null : <Beam />}
      </View>
      <View style={styles.text}>
        <Txt numberOfLines={failed ? 3 : 1} tone='strong' weight='600'>
          {t(photoScanTitle(scan))}
        </Txt>
        <Txt size={13} tone='muted'>
          {attempt ? `${subject} · ${t(attempt)}` : subject}
        </Txt>
      </View>
      {failed ? (
        <FailedActions date={date} scan={scan} />
      ) : (
        <SparklesIcon color={colors.accent} size={20} />
      )}
    </Animated.View>
  );
}

function Beam() {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(
      withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) }), -1, true),
    );
  }, [progress]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: (progress.get() * 1.3 - 0.3) * THUMB }],
  }));
  return <Animated.View style={[styles.beam, style]} />;
}

function FailedActions({ date, scan }: { date: string; scan: FoodPhotoScan }) {
  const retry = useRetryScanMutation();
  const remove = useDeleteScanMutation();

  return (
    <View style={styles.actions}>
      <Btn
        icon={RotateCwIcon}
        label={t({ en: 'Try again', pl: 'Spróbuj ponownie' })}
        loading={retry.isPending}
        onPress={() => retry.mutate(scan.id)}
        size='sm'
        variant='ghost'
      />
      <Btn
        icon={PencilIcon}
        label={t({ en: 'Enter by hand', pl: 'Wpisz ręcznie' })}
        onPress={() =>
          nav.open('CreateFood', {
            barcode: scan.barcode ?? undefined,
            date,
            log: scan.grams !== null,
            mode: 'manual',
          })
        }
        size='sm'
        variant='ghost'
      />
      <Btn
        icon={Trash2Icon}
        label={t({ en: 'Delete', pl: 'Usuń' })}
        loading={remove.isPending}
        onPress={() => remove.mutate(scan.id)}
        size='sm'
        variant='ghostDanger'
      />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row' },
  beam: {
    backgroundColor: 'rgba(125, 211, 252, 0.45)',
    height: '30%',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  row: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: space.sm,
    padding: space.xs,
  },
  text: { flex: 1, gap: 2 },
  thumb: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderRadius: 12,
    height: THUMB,
    justifyContent: 'center',
    overflow: 'hidden',
    width: THUMB,
  },
});
