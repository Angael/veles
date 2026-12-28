import { useRef, useState, type Ref } from 'react';
import { Pressable, TextInput, type TextInputInstance, View, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { parseMetric, scrubTuning, type MetricField } from '@/pages/workouts/metrics';
import { t } from '../../i18n';
import { colors, FONT } from '../../theme';
import { tick } from '../../ui/haptics';
import { Txt } from '../../ui/Txt';
import { metric } from '../display';

type Props = {
  field: MetricField;
  value: number | null;
  hint: number;
  onChange: (value: number | null) => void;
  ref?: Ref<TextInputInstance>;
  next?: () => void;
  large?: boolean;
  more?: () => void;
};

/** A drag pulls the scale left to increase. Keep the typed text intact until blur, including 1, or 1:0. */
export function MetricInput({ field, value, hint, onChange, ref, next, large, more }: Props) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const input = useRef<TextInputInstance>(null);
  const { max, tiers, pixelsPerStep = 12 } = scrubTuning(field);
  const start = value ?? hint;
  const current = useSharedValue(start);
  const previous = useSharedValue(0);
  const dragging = useSharedValue(false);
  const scale = useAnimatedStyle(() => ({ transform: [{ scale: dragging.get() ? 1.04 : 1 }] }));
  function scrub(number: number) {
    setDraft(null);
    tick();
    onChange(number);
  }
  const pan = Gesture.Pan()
    .activeOffsetX([-9, 9])
    .failOffsetY([-10, 10])
    .onStart(() => {
      dragging.set(true);
      previous.set(0);
      current.set(start);
    })
    .onUpdate((event) => {
      const steps = Math.trunc((previous.get() - event.translationX) / pixelsPerStep);
      if (!steps) return;
      previous.set(previous.get() - steps * pixelsPerStep);
      let step = 1;
      for (const tier of tiers) if (Math.abs(event.velocityX) >= tier.from * 1000) step = tier.step;
      const number = Math.min(
        max,
        Math.max(0, Math.round((current.get() + steps * step) * 100) / 100),
      );
      if (number !== current.get()) {
        current.set(number);
        scheduleOnRN(scrub, number);
      }
    })
    .onFinalize(() => {
      dragging.set(false);
    });
  const shown = value === null ? '' : metric(field, value);
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.box, scale]}>
        <TextInput
          ref={(node) => {
            input.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
          }}
          accessibilityLabel={t(field.label)}
          value={draft ?? shown}
          placeholder={metric(field, hint)}
          placeholderTextColor={colors.mutedStrong}
          keyboardType={field.key === 'reps' ? 'number-pad' : 'decimal-pad'}
          returnKeyType={next ? 'next' : 'done'}
          submitBehavior={next ? 'submit' : 'blurAndSubmit'}
          onSubmitEditing={next}
          onFocus={() => {
            setFocused(true);
            if (shown) input.current?.setSelection(0, shown.length);
          }}
          onBlur={() => {
            setFocused(false);
            setDraft(null);
          }}
          onChangeText={(text) => {
            setDraft(text);
            const parsed = parseMetric(field, text);
            if (parsed !== null)
              onChange(
                Math.min(
                  field.key === 'weightKg' ? max : Infinity,
                  field.key === 'reps' ? Math.round(parsed) : parsed,
                ),
              );
            else if (!text.trim()) onChange(null);
          }}
          maxLength={10}
          maxFontSizeMultiplier={1.15}
          style={[styles.input, large && { fontSize: 24, height: 56 }]}
        />
        {field.cellUnit ? (
          <View pointerEvents='none' style={{ paddingRight: 7 }}>
            <Txt tone='muted' size={12}>
              {t(field.cellUnit)}
            </Txt>
          </View>
        ) : null}
        {!focused ? (
          <Pressable
            accessible={false}
            onLongPress={more}
            style={StyleSheet.absoluteFill}
            onPress={() => input.current?.focus()}
          />
        ) : null}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  input: {
    flex: 1,
    fontSize: 18,
    height: 44,
    textAlign: 'center',
    fontFamily: FONT,
    fontWeight: '600',
    color: colors.textStrong,
    padding: 0,
    fontVariant: ['tabular-nums'],
  },
});
