import XIcon from 'lucide-react-native/icons/x';
import { useState } from 'react';
import { View } from 'react-native';
import { jsonFile } from '../../api/jsonFile';
import { t } from '../../i18n';
import { colors } from '../../theme';
import { Btn } from '../../ui/Btn';
import { Txt } from '../../ui/Txt';

const hints = [
  {
    en: 'Drag a number left to increase it, right to decrease it. Tap to type.',
    pl: 'Przeciągnij liczbę w lewo, by ją zwiększyć, lub w prawo, by zmniejszyć. Dotknij, by wpisać.',
  },
  {
    en: 'Hold the set number for more actions. Swipe the tick left to delete.',
    pl: 'Przytrzymaj numer serii, aby zobaczyć opcje. Przesuń haczyk w lewo, aby usunąć serię.',
  },
  {
    en: 'Tap a set number to switch to warm-up, drop set or failure.',
    pl: 'Dotknij numeru serii, aby wybrać rozgrzewkę, drop set lub serię do upadku.',
  },
];
export function Tip() {
  const [file] = useState(() => jsonFile('workout-tips.json'));
  const [index, setIndex] = useState(() => Number(file.read()) || 0);
  const hint = hints[index];
  if (!hint) return null;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primarySurface,
        borderRadius: 12,
        padding: 10,
      }}
    >
      <Txt style={{ flex: 1 }} size={13}>
        {t(hint)}
      </Txt>
      <Btn
        size='sm'
        label={t({ en: 'Got it', pl: 'Rozumiem' })}
        variant='ghost'
        icon={XIcon}
        onPress={() => {
          file.write(index + 1);
          setIndex(index + 1);
        }}
      />
    </View>
  );
}
