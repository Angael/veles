import ShareIcon from 'lucide-react-native/icons/share-2';
import { useState } from 'react';
import { Share } from 'react-native';
import { t } from '../i18n';
import { Btn } from '../ui/Btn';
import { Field } from '../ui/Field';
import { Sheet } from '../ui/Sheet';
import { TextField } from '../ui/TextField';
import { Txt } from '../ui/Txt';
import { useCreateAgentKeyMutation } from './agents.query';
import { agentSetup } from './agentSetup';
import { CopyBlock } from './CopyBlock';

type CreateAgentKeySheetProps = { onClose: () => void; open: boolean; userName: string };

/** Names a new key, then shows its setup prompt once; closing the sheet forgets the key. */
export function CreateAgentKeySheet({ onClose, open, userName }: CreateAgentKeySheetProps) {
  const [name, setName] = useState('Vel');
  const create = useCreateAgentKeyMutation();

  function close() {
    onClose();
    create.reset();
    setName('Vel');
  }

  return (
    <Sheet
      onClose={close}
      open={open}
      title={
        create.data
          ? t({ en: 'Key created', pl: 'Klucz utworzony' })
          : t({ en: 'New agent key', pl: 'Nowy klucz agenta' })
      }
    >
      {create.data ? (
        <SetupGuide apiKey={create.data} onClose={close} userName={userName} />
      ) : (
        <>
          <Field
            error={create.error?.message}
            hint={t({
              en: 'Name the key after the agent that will use it.',
              pl: 'Nazwij klucz tak jak agenta, który będzie go używać.',
            })}
            label={t({ en: 'Key name', pl: 'Nazwa klucza' })}
          >
            <TextField
              accessibilityLabel={t({ en: 'Key name', pl: 'Nazwa klucza' })}
              autoFocus
              maxLength={32}
              onChangeText={setName}
              onSubmitEditing={() => {
                if (name.trim() && !create.isPending) create.mutate(name.trim());
              }}
              returnKeyType='done'
              selectTextOnFocus
              value={name}
            />
          </Field>
          <Btn
            disabled={!name.trim()}
            loading={create.isPending}
            onPress={() => create.mutate(name.trim())}
            size='lg'
          >
            {t({ en: 'Create key', pl: 'Utwórz klucz' })}
          </Btn>
        </>
      )}
    </Sheet>
  );
}

type SetupGuideProps = { apiKey: string; onClose: () => void; userName: string };

function SetupGuide({ apiKey, onClose, userName }: SetupGuideProps) {
  const [manual, setManual] = useState(false);
  const { configs, prompt } = agentSetup(apiKey, userName);

  return (
    <>
      <Txt size={14} tone='muted'>
        {t({
          en: 'It is shown only once. Send this prompt to your AI agent, or to the person who runs it.',
          pl: 'Zobaczysz go tylko raz. Wyślij ten prompt do swojego agenta AI albo do osoby, która go obsługuje.',
        })}
      </Txt>
      <CopyBlock
        code={prompt}
        label={t({ en: 'Prompt for your AI agent', pl: 'Prompt dla agenta AI' })}
        numberOfLines={5}
      />
      <Btn
        icon={ShareIcon}
        onPress={() => void Share.share({ message: prompt }).catch(() => undefined)}
        variant='outline'
      >
        {t({ en: 'Send the prompt', pl: 'Wyślij prompt' })}
      </Btn>
      <Txt size={13} tone='muted'>
        {t({
          en: 'After the agent confirms, delete the message or thread that contains the key. This reduces exposure, but your AI provider can keep copies. Manual setup keeps the key out of chat.',
          pl: 'Gdy agent potwierdzi połączenie, usuń wiadomość lub wątek z kluczem. To ogranicza ryzyko, ale dostawca AI może zachować kopie. Ręczna konfiguracja nie przekazuje klucza przez czat.',
        })}
      </Txt>
      {manual ? (
        configs.map(({ code, label }) => <CopyBlock code={code} key={label} label={label} />)
      ) : (
        <Btn onPress={() => setManual(true)} variant='ghost'>
          {t({ en: 'Manual setup', pl: 'Ręczna konfiguracja' })}
        </Btn>
      )}
      <Btn onPress={onClose} size='lg'>
        {t({ en: 'Done', pl: 'Gotowe' })}
      </Btn>
    </>
  );
}
