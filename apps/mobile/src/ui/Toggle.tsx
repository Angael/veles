import { Switch } from 'react-native';
import { colors } from '../theme';

type ToggleProps = {
  disabled?: boolean;
  label: string;
  onChange: (value: boolean) => void;
  value: boolean;
};

export function Toggle({ disabled, label, onChange, value }: ToggleProps) {
  return (
    <Switch
      accessibilityLabel={label}
      disabled={disabled}
      onValueChange={onChange}
      thumbColor={value ? '#ffffff' : '#9aa5b1'}
      trackColor={{ false: colors.surfaceRaised, true: colors.primaryStrong }}
      value={value}
    />
  );
}
