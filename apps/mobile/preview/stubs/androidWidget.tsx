import type { ReactNode } from 'react';
import { Image, Text, View, type ViewStyle } from 'react-native';
import type {
  FlexWidgetProps,
  FlexWidgetStyle,
  SvgWidgetProps,
  TextWidgetProps,
} from 'react-native-android-widget';

export const registerWidgetTaskHandler = () => undefined;
export const requestPinWidget = () => Promise.resolve(false);
export const requestWidgetUpdate = () => Promise.resolve();

const size = (value: number | string | undefined) => {
  if (value === 'match_parent') return '100%';
  return typeof value === 'number' ? value : undefined;
};

/** Draws widget styles with normal views, close enough to check a layout in the browser. */
function toViewStyle({ backgroundGradient, flexGap, height, width, ...style }: FlexWidgetStyle) {
  return {
    flexShrink: 0,
    gap: flexGap,
    height: size(height),
    width: size(width),
    ...style,
    ...(backgroundGradient && {
      backgroundImage: `linear-gradient(135deg, ${backgroundGradient.from}, ${backgroundGradient.to})`,
    }),
  } as ViewStyle;
}

export function FlexWidget({ children, style = {} }: FlexWidgetProps) {
  return <View style={toViewStyle(style)}>{children}</View>;
}

export function OverlapWidget({ children, style = {} }: FlexWidgetProps) {
  return (
    <View style={toViewStyle(style)}>
      {(children as ReactNode[]).map((child, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- The layers never move.
        <View key={index} style={{ position: 'absolute' }}>
          {child}
        </View>
      ))}
    </View>
  );
}

export function SvgWidget({ style, svg }: SvgWidgetProps) {
  return (
    <Image
      source={{ uri: `data:image/svg+xml,${encodeURIComponent(String(svg))}` }}
      style={{ height: Number(style?.height), width: Number(style?.width) }}
    />
  );
}

export function TextWidget({ style, text }: TextWidgetProps) {
  const weight = /_(\d+)/.exec(style?.fontFamily ?? '')?.[1] as '400' | '500' | '600' | undefined;
  return (
    <Text
      numberOfLines={1}
      style={{
        color: style?.color,
        fontFamily: 'Geist',
        fontSize: style?.fontSize,
        fontWeight: weight,
        marginTop: style?.marginTop,
        paddingBottom: style?.paddingBottom,
      }}
    >
      {text.replaceAll(' ', '\u00a0')}
    </Text>
  );
}
