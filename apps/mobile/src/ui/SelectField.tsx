import ChevronDownIcon from 'lucide-react-native/icons/chevron-down';
import { useState } from 'react';
import { colors } from '../theme';
import { FieldButton } from './FieldButton';
import { Menu } from './Menu';

type SelectFieldProps<Value extends string> = {
  label: string;
  onChange: (value: Value) => void;
  options: { description?: string; label: string; value: Value }[];
  placeholder?: string;
  value: Value | null;
};

export function SelectField<Value extends string>({
  label,
  onChange,
  options,
  placeholder = '',
  value,
}: SelectFieldProps<Value>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <>
      <FieldButton
        icon={<ChevronDownIcon color={colors.muted} size={18} />}
        label={label}
        muted={!selected}
        onPress={() => setOpen(true)}
        text={selected?.label ?? placeholder}
      />
      <Menu
        items={options.map((option) => ({
          description: option.description,
          key: option.value,
          label: option.label,
          onPress: () => onChange(option.value),
          selected: option.value === value,
        }))}
        onClose={() => setOpen(false)}
        open={open}
        title={label}
      />
    </>
  );
}
