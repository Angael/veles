import { getFoodBarcode } from '@/lib/foodBarcode';
import { useIsFocused } from '@react-navigation/native';
import { requireNativeView } from 'expo';
import { useCameraPermissions } from 'expo-image-picker';
import CameraOffIcon from 'lucide-react-native/icons/camera-off';
import FlashlightIcon from 'lucide-react-native/icons/flashlight';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, View, type ViewProps } from 'react-native';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { longPressFeedback } from '../ui/haptics';
import { Txt } from '../ui/Txt';
import { BarcodeOutline, type Point, ScanGuide } from './ScanOverlay';

type ReadEvent = {
  nativeEvent: { corners?: Point[]; data: string | null; format?: string };
};

/** Kotlin code: `modules/barcode-camera`. */
const NativeCamera = requireNativeView<
  ViewProps & { onRead: (event: ReadEvent) => void; reading: boolean; torch: boolean }
>('VelesBarcodeCamera');

/** One wrong read must not open a wrong product. */
const READS_NEEDED = 2;
/** A barcode out of view for this long is forgotten, so showing it again counts as a new scan. */
const FORGET_MS = 750;

type BarcodeCameraProps = {
  /** Shown over the bottom of the picture. */
  notice?: ReactNode;
  onScan: (barcode: string) => void;
  /** Something covers the camera, so it does not read at all. */
  covered?: boolean;
  /** Reports nothing new, but still outlines the barcode, e.g. during a lookup. */
  paused?: boolean;
};

type Seen = { at: number; barcode: string; reads: number };

/** Camera picture that reads food barcodes, outlines the one in view, and reports it once. */
export function BarcodeCamera({
  covered = false,
  notice,
  onScan,
  paused = false,
}: BarcodeCameraProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [corners, setCorners] = useState<Point[] | null>(null);
  const [accepted, setAccepted] = useState(false);
  const seen = useRef<Seen | null>(null);

  useEffect(() => {
    if (permission?.canAskAgain && !permission.granted) void requestPermission();
  }, [permission, requestPermission]);
  useEffect(() => {
    if (paused) return;
    setCorners(null);
    setAccepted(false);
    // The product that was just scanned may still be in view.
    if (seen.current) seen.current.at = Date.now();
  }, [paused]);

  function read({ nativeEvent }: ReadEvent) {
    const { corners: found, data, format } = nativeEvent;
    const barcode = data === null ? null : getFoodBarcode(data, format);
    if (!barcode) {
      setCorners(null);
      return;
    }
    if (paused && barcode !== seen.current?.barcode) return;
    const now = Date.now();
    const last = seen.current;
    const isSame = last?.barcode === barcode && now - last.at < FORGET_MS;
    const reads = isSame ? last.reads + 1 : 1;
    seen.current = { at: now, barcode, reads };
    setCorners(found ?? null);
    if (paused || reads !== READS_NEEDED) return;
    longPressFeedback();
    setAccepted(true);
    onScan(barcode);
  }

  // Typed barcodes still work without the camera, so the notice shows in both cases.
  const bottomNotice = notice ? <View style={styles.notice}>{notice}</View> : null;
  if (permission && !permission.granted) {
    return (
      <View style={styles.root}>
        <NoPermission />
        {bottomNotice}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {permission ? (
        <NativeCamera
          onRead={read}
          reading={!covered}
          style={StyleSheet.absoluteFill}
          torch={torch && !covered}
        />
      ) : null}
      <ScanGuide visible={corners === null} />
      <BarcodeOutline accepted={accepted} corners={corners} />
      <View style={styles.torch}>
        <Btn
          icon={FlashlightIcon}
          label={t({ en: 'Flashlight', pl: 'Latarka' })}
          onPress={() => setTorch(!torch)}
          variant={torch ? 'white' : 'outline'}
        />
      </View>
      {bottomNotice}
    </View>
  );
}

/** Turns the camera off while another screen covers the scanner. */
export function ScreenBarcodeCamera(props: BarcodeCameraProps) {
  return useIsFocused() ? <BarcodeCamera {...props} /> : <View style={styles.root} />;
}

function NoPermission() {
  return (
    <View style={styles.permission}>
      <CameraOffIcon color={colors.muted} size={32} />
      <Txt style={styles.center} tone='muted'>
        {t({
          en: 'Allow the camera in the phone settings to scan barcodes.',
          pl: 'Aby skanować kody, zezwól na aparat w ustawieniach telefonu.',
        })}
      </Txt>
      <Btn onPress={() => void Linking.openSettings()} variant='outline'>
        {t({ en: 'Open settings', pl: 'Otwórz ustawienia' })}
      </Btn>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  notice: { bottom: space.sm, left: space.sm, position: 'absolute', right: space.sm },
  permission: { alignItems: 'center', gap: space.md, padding: space.xl },
  root: {
    backgroundColor: '#000000',
    borderRadius: radius.md,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  torch: { position: 'absolute', right: space.sm, top: space.sm },
});
