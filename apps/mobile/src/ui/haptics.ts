import * as Haptics from 'expo-haptics';

/** Small tick for steppers, pickers, and toggles. */
export function tick() {
  void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Clock_Tick).catch(() => undefined);
}

/** Longer feedback when a long press starts something. */
export function longPressFeedback() {
  void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Long_Press).catch(() => undefined);
}

export function successFeedback() {
  void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm).catch(() => undefined);
}

export function errorFeedback() {
  void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Reject).catch(() => undefined);
}
