import { useState, type FormEvent } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../lib/format';
import { Checkbox, Field, FormMessage, SecondaryButton, inputClass } from '../FormControls';

/** 회원정보: 이메일(읽기 전용), 닉네임, 마케팅 수신 동의, 가입일 */
export function ProfileForm() {
  const { user, profile, updateProfile } = useAuth();
  const [nickname, setNickname] = useState(profile?.nickname ?? '');
  const [marketing, setMarketing] = useState(profile?.marketing_opt_in ?? false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user || !profile) return null;

  const dirty = nickname.trim() !== (profile.nickname ?? '') || marketing !== profile.marketing_opt_in;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (nickname.trim().length < 2) return setMessage({ tone: 'error', text: '닉네임은 2자 이상으로 입력해 주세요.' });
    setBusy(true);
    const result = await updateProfile({ nickname: nickname.trim(), marketing_opt_in: marketing });
    setBusy(false);
    setMessage(result.error ? { tone: 'error', text: result.error } : { tone: 'success', text: '저장했어요.' });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-md space-y-7">
      <Field label="이메일" htmlFor="profile-email" hint="이메일은 로그인 아이디라 바꿀 수 없어요.">
        <input id="profile-email" type="email" value={user.email} disabled className={inputClass} />
      </Field>
      <Field label="닉네임" htmlFor="profile-nickname">
        <input
          id="profile-nickname"
          type="text"
          maxLength={20}
          autoComplete="nickname"
          value={nickname}
          onChange={(e) => {
            setNickname(e.target.value);
            setMessage(null);
          }}
          className={inputClass}
        />
      </Field>
      <div>
        <p className="eyebrow mb-3">소식 받기</p>
        <Checkbox
          id="profile-marketing"
          checked={marketing}
          onChange={(v) => {
            setMarketing(v);
            setMessage(null);
          }}
        >
          새 원두와 칼럼 소식을 이메일로 받을게요 (선택)
        </Checkbox>
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-stone-500">
        가입일 {formatDate(user.created_at)}
      </p>
      {message && <FormMessage tone={message.tone}>{message.text}</FormMessage>}
      <SecondaryButton type="submit" disabled={busy || !dirty}>
        {busy ? '저장 중' : '회원정보 저장'}
      </SecondaryButton>
    </form>
  );
}
