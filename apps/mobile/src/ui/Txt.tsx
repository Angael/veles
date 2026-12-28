import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors, FONT } from '../theme';

type TxtProps = TextProps & {
  /** `strong` is for headings and values, `muted` for secondary text. */
  tone?: 'default' | 'strong' | 'muted' | 'danger' | 'success';
  size?: number;
  weight?: '400' | '500' | '600' | '700';
};

/** All app text: the Veles font and colors, and a limit so large system fonts do not break rows. */
export function Txt({ size = 15, style, tone = 'default', weight = '400', ...props }: TxtProps) {
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...props}
      style={[
        styles.base,
        styles[tone],
        { fontSize: size, fontWeight: weight, lineHeight: Math.round(size * 1.35) },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: { fontFamily: FONT, includeFontPadding: false },
  danger: { color: colors.danger },
  default: { color: colors.text },
  muted: { color: colors.muted },
  strong: { color: colors.textStrong },
  success: { color: colors.success },
});
