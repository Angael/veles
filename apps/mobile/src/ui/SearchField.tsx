import SearchIcon from 'lucide-react-native/icons/search';
import XIcon from 'lucide-react-native/icons/x';
import { StyleSheet } from 'react-native';
import { t } from '../i18n';
import { colors } from '../theme';
import { Btn } from './Btn';
import { TextField } from './TextField';

type SearchFieldProps = {
  label: string;
  onChange: (text: string) => void;
  /** Defaults to the label. */
  placeholder?: string;
  value: string;
};

export function SearchField({ label, onChange, placeholder = label, value }: SearchFieldProps) {
  return (
    <TextField
      accessibilityLabel={label}
      autoCorrect={false}
      leading={<SearchIcon color={colors.muted} size={19} />}
      onChangeText={onChange}
      placeholder={placeholder}
      returnKeyType='search'
      style={styles.field}
      trailing={
        value ? (
          <Btn
            icon={XIcon}
            label={t({ en: 'Clear', pl: 'Wyczyść' })}
            onPress={() => onChange('')}
            size='sm'
            variant='ghost'
          />
        ) : null
      }
      value={value}
    />
  );
}

const styles = StyleSheet.create({ field: { paddingRight: 5 } });
