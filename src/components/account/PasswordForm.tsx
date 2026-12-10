import { useState, type FormEvent } from 'react';
import { PASSWORD_MIN, useAuth } from '../../hooks/useAuth';
import { Field, FormMessage, SecondaryButton, inputClass } from '../FormControls';

/** 비밀번호 변경 (로그인한 상태에서) */
export function PasswordForm() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < PASSWORD_MIN)
      return setMessage({ tone: 'error', text: `비밀번호는 ${PASSWORD_MIN}자 이상으로 입력해 주세요.` });
    if (password !== confirm) return setMessage({ tone: 'error', text: '비밀번호 확인이 일치하지 않아요.' });
    setBusy(true);
    const result = await updatePassword(password);
    setBusy(false);
    if (result.error) return setMessage({ tone: 'error', text: result.error });
    setPassword('');
    setConfirm('');
    setMessage({ tone: 'success', text: '비밀번호를 바꿨어요.' });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-md space-y-7">
      <Field label="새 비밀번호" htmlFor="change-password" hint={`${PASSWORD_MIN}자 이상`}>
        <input
          id="change-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="새 비밀번호 확인" htmlFor="change-confirm">
        <input
          id="change-confirm"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={inputClass}
        />
      </Field>
      {message && <FormMessage tone={message.tone}>{message.text}</FormMessage>}
      <SecondaryButton type="submit" disabled={busy || !password}>
        {busy ? '저장 중' : '비밀번호 바꾸기'}
      </SecondaryButton>
    </form>
  );
}
