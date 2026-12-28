import { useEffect } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export type PhotoOrigin = { height: number; width: number; x: number; y: number };

const MAX_ZOOM = 5;
const DOUBLE_TAP_ZOOM = 2.5;
const PAGE_VELOCITY = 500;
const CLOSE_DRAG = 110;
const CLOSE_VELOCITY = 900;
const SPRING = { damping: 26, overshootClamping: true, stiffness: 240 };

type Options = {
  count: number;
  height: number;
  initialIndex: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  origin: PhotoOrigin;
  width: number;
};

/**
 * All movement of the full-screen photos, on the UI thread. One pan gesture does three jobs, picked
 * by its first movement: sideways turns the page, up or down closes, and a zoomed photo moves.
 */
export function usePhotoViewer({
  count,
  height,
  initialIndex,
  onClose,
  onIndexChange,
  origin,
  width,
}: Options) {
  const open = useSharedValue(0);
  const drag = useSharedValue(0);
  const index = useSharedValue(initialIndex);
  const pager = useSharedValue(-initialIndex * width);
  const zoom = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const start = useSharedValue({ pager: 0, x: 0, y: 0 });
  const mode = useSharedValue<'close' | 'move' | 'none' | 'page'>('none');
  const pinching = useSharedValue(false);
  /** The point of the photo between the fingers, and the zoom when they came down. */
  const anchor = useSharedValue({ x: 0, y: 0, zoom: 1 });
  const aspects = useSharedValue<Record<number, number>>({});

  useEffect(() => {
    open.set(withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) }));
  }, [open]);

  function close() {
    open.set(
      withTiming(0, { duration: 190, easing: Easing.in(Easing.quad) }, () => {
        scheduleOnRN(onClose);
      }),
    );
  }

  /** How far a zoomed photo can move before its edge comes into the screen. */
  function limits(atZoom: number) {
    'worklet';
    const aspect = aspects.get()[index.get()] ?? width / height;
    return {
      x: Math.max(0, (Math.min(width, height * aspect) * atZoom - width) / 2),
      y: Math.max(0, (Math.min(height, width / aspect) * atZoom - height) / 2),
    };
  }

  function clamp(value: number, limit: number) {
    'worklet';
    return Math.min(limit, Math.max(-limit, value));
  }

  function settle(nextZoom: number, nextX: number, nextY: number) {
    'worklet';
    const limit = limits(nextZoom);
    zoom.set(withSpring(nextZoom, SPRING));
    x.set(withSpring(clamp(nextX, limit.x), SPRING));
    y.set(withSpring(clamp(nextY, limit.y), SPRING));
  }

  const pan = Gesture.Pan()
    .averageTouches(true)
    .onStart(() => {
      mode.set('none');
      start.set({ pager: pager.get(), x: x.get(), y: y.get() });
    })
    .onUpdate(({ translationX, translationY }) => {
      if (pinching.get()) {
        // The pinch moves the photo itself; the pan goes on from there when a finger lifts.
        mode.set('move');
        start.set({ ...start.get(), x: x.get() - translationX, y: y.get() - translationY });
        return;
      }
      if (mode.get() === 'none') {
        // The first event often has no movement yet.
        if (Math.hypot(translationX, translationY) < 3) return;
        if (zoom.get() > 1.01) mode.set('move');
        else mode.set(Math.abs(translationX) > Math.abs(translationY) ? 'page' : 'close');
      }
      const from = start.get();
      if (mode.get() === 'move') {
        const limit = limits(zoom.get());
        x.set(clamp(from.x + translationX, limit.x));
        y.set(clamp(from.y + translationY, limit.y));
      } else if (mode.get() === 'page') {
        const next = from.pager + translationX;
        const last = -(count - 1) * width;
        // Beyond the first and last photo the page follows slower.
        if (next > 0) pager.set(next / 3);
        else pager.set(next < last ? last + (next - last) / 3 : next);
      } else {
        drag.set(translationY);
      }
    })
    .onEnd(({ translationX, translationY, velocityX, velocityY }) => {
      if (mode.get() === 'move' && zoom.get() > 1) {
        const limit = limits(zoom.get());
        x.set(withDecay({ clamp: [-limit.x, limit.x], velocity: velocityX }));
        y.set(withDecay({ clamp: [-limit.y, limit.y], velocity: velocityY }));
      } else if (mode.get() === 'page') {
        const fast = Math.abs(velocityX) > PAGE_VELOCITY;
        const turned = fast || Math.abs(translationX) > width / 3;
        const step = translationX < 0 ? 1 : -1;
        const target = Math.min(count - 1, Math.max(0, index.get() + (turned ? step : 0)));
        pager.set(withSpring(-target * width, { ...SPRING, velocity: velocityX }));
        if (target !== index.get()) {
          index.set(target);
          scheduleOnRN(onIndexChange, target);
        }
      } else if (mode.get() === 'close') {
        if (Math.abs(translationY) > CLOSE_DRAG || Math.abs(velocityY) > CLOSE_VELOCITY) {
          scheduleOnRN(close);
        } else {
          drag.set(withSpring(0, SPRING));
        }
      }
    });

  const pinch = Gesture.Pinch()
    .onStart(({ focalX, focalY }) => {
      pinching.set(true);
      const scale = zoom.get();
      anchor.set({
        x: (focalX - width / 2 - x.get()) / scale,
        y: (focalY - height / 2 - y.get()) / scale,
        zoom: scale,
      });
    })
    .onUpdate(({ focalX, focalY, scale }) => {
      const from = anchor.get();
      const next = Math.min(MAX_ZOOM, Math.max(0.7, from.zoom * scale));
      zoom.set(next);
      x.set(focalX - width / 2 - from.x * next);
      y.set(focalY - height / 2 - from.y * next);
    })
    .onFinalize(() => {
      if (!pinching.get()) return;
      pinching.set(false);
      settle(Math.max(1, zoom.get()), x.get(), y.get());
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((event) => {
      if (zoom.get() > 1.01) {
        settle(1, 0, 0);
        return;
      }
      const grow = DOUBLE_TAP_ZOOM - 1;
      settle(DOUBLE_TAP_ZOOM, (width / 2 - event.x) * grow, (height / 2 - event.y) * grow);
    });

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: open.get() * interpolate(Math.abs(drag.get()), [0, 320], [1, 0.25], 'clamp'),
  }));
  const contentStyle = useAnimatedStyle(() => {
    const away = 1 - open.get();
    const originY = origin.y + origin.height / 2 - height / 2;
    const dragScale = interpolate(Math.abs(drag.get()), [0, height], [1, 0.6], 'clamp');
    return {
      opacity: Math.min(1, open.get() * 2.5),
      transform: [
        { translateY: originY * away + drag.get() },
        { scale: (1 - away * (1 - origin.width / width)) * dragScale },
      ],
    };
  });
  const zoomStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: zoom.get() }],
  }));

  return {
    backdropStyle,
    close,
    contentStyle,
    gesture: Gesture.Race(doubleTap, Gesture.Simultaneous(pan, pinch)),
    pager,
    setAspect: (position: number, aspect: number) =>
      aspects.set({ ...aspects.get(), [position]: aspect }),
    zoomStyle,
  };
}
