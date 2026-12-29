import MailIcon from 'lucide-react-native/icons/mail';
import { useState } from 'react';
import { t } from '../i18n';
import { Btn } from '../ui/Btn';
import { Field } from '../ui/Field';
import { TextField } from '../ui/TextField';
import { showToast } from '../ui/toast';
import { useSendInvitationMutation } from './friends.query';

export function InviteForm() {
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const send = useSendInvitationMutation();

  function submit() {
    const address = email.trim();
    if (send.isPending) return;
    if (!/^\S+@\S+\.\S+$/.test(address)) {
      setProblem(t({ en: 'Enter an email address.', pl: 'Wpisz adres e-mail.' }));
      return;
    }
    send.mutate(address, {
      onError: (error) => setProblem(error.message),
      onSuccess: ({ delivered }) => {
        if (delivered) {
          setEmail('');
          showToast(t({ en: 'Invitation sent', pl: 'Zaproszenie wysłane' }));
          return;
        }
        setProblem(
          t({
            en: 'Invitation saved, but email delivery failed. You can resend it below.',
            pl: 'Zaproszenie zapisane, ale nie udało się wysłać e-maila. Możesz wysłać je ponownie poniżej.',
          }),
        );
      },
    });
  }

  return (
    <>
      <Field error={problem} label={t({ en: 'Email address', pl: 'Adres e-mail' })}>
        <TextField
          accessibilityLabel={t({ en: 'Email address', pl: 'Adres e-mail' })}
          autoCapitalize='none'
          autoComplete='email'
          autoCorrect={false}
          keyboardType='email-address'
          onChangeText={(text) => {
            setEmail(text);
            setProblem(null);
          }}
          onSubmitEditing={submit}
          placeholder={t({ en: 'person@example.com', pl: 'osoba@example.com' })}
          returnKeyType='send'
          value={email}
        />
      </Field>
      <Btn disabled={!email.trim()} icon={MailIcon} loading={send.isPending} onPress={submit}>
        {t({ en: 'Invite friend', pl: 'Zaproś znajomego' })}
      </Btn>
    </>
  );
}
