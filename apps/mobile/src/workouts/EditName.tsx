import { useState } from 'react';
import { Keyboard } from 'react-native';
import { t } from '../i18n';
import { Btn } from '../ui/Btn';
import { Sheet } from '../ui/Sheet';
import { TextField } from '../ui/TextField';
import { Field } from '../ui/Field';
import { useWorkoutChange } from './workouts.query';

type Props = {
  title: string;
  name: string;
  description?: string;
  onClose: () => void;
  save: (values: { name: string; description: string }) => Promise<unknown>;
};

export function EditName({ title, name, description, onClose, save }: Props) {
  const [value, setValue] = useState(name);
  const [detail, setDetail] = useState(description ?? '');
  const change = useWorkoutChange(
    () => save({ name: value.trim(), description: detail.trim() }),
    onClose,
  );
  return (
    <Sheet open title={title} onClose={onClose}>
      <Field label={t({ en: 'Name', pl: 'Nazwa' })}>
        <TextField autoFocus defaultValue={name} onChangeText={setValue} maxLength={200} />
      </Field>
      {description !== undefined ? (
        <Field label={t({ en: 'Description (optional)', pl: 'Opis (opcjonalnie)' })}>
          <TextField
            multiline
            maxLength={2000}
            defaultValue={description}
            onChangeText={setDetail}
          />
        </Field>
      ) : null}
      <Btn
        disabled={!value.trim()}
        loading={change.isPending}
        onPress={() => {
          Keyboard.dismiss();
          change.mutate();
        }}
      >
        {t({ en: 'Save', pl: 'Zapisz' })}
      </Btn>
    </Sheet>
  );
}
