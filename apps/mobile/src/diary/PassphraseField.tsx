import EyeIcon from 'lucide-react-native/icons/eye';
import EyeOffIcon from 'lucide-react-native/icons/eye-off';
import { type Ref, useState } from 'react';
import { StyleSheet, type TextInputInstance } from 'react-native';
import { t } from '../i18n';
import { Btn } from '../ui/Btn';
import { TextField } from '../ui/TextField';

type PassphraseFieldProps = {
  /** Lets a password manager offer to save it instead of filling it in. */
  isNew: boolean;
  label: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
  ref?: Ref<TextInputInstance>;
  returnKeyType: 'go' | 'next';
  value: string;
};

export function PassphraseField({
  isNew,
  label,
  onChange,
  onSubmit,
  ref,
  returnKeyType,
  value,
}: PassphraseFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      accessibilityLabel={label}
      autoCapitalize='none'
      autoComplete={isNew ? 'new-password' : 'current-password'}
      autoCorrect={false}
      onChangeText={onChange}
      onSubmitEditing={onSubmit}
      ref={ref}
      returnKeyType={returnKeyType}
      secureTextEntry={!visible}
      style={styles.field}
      submitBehavior='submit'
      trailing={
        <Btn
          icon={visible ? EyeOffIcon : EyeIcon}
          label={
            visible
              ? t({ en: 'Hide passphrase', pl: 'Ukryj hasło' })
              : t({ en: 'Show passphrase', pl: 'Pokaż hasło' })
          }
          onPress={() => setVisible(!visible)}
          size='sm'
          variant='ghost'
        />
      }
      value={value}
    />
  );
}

const styles = StyleSheet.create({ field: { paddingRight: 5 } });
