import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Checkbox,
  DemoNotice,
  Field,
  FormMessage,
  PrimaryButton,
  inputClass,
} from '../components/FormControls';
import { SIGNUP_OPEN } from '../config';
import { PASSWORD_MIN, useAuth } from '../hooks/useAuth';
import {
  FORGOT_HREF,
  LOGIN_HREF,
  MY_HREF,
  PRIVACY_HREF,
  SIGNUP_HREF,
  TERMS_HREF,
  navigate,
} from '../hooks/useRoute';

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** 로그인·가입 화면 공통 틀: 좁은 가운데 칸 */
function AuthShell({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  const { isDemo } = useAuth();
  return (
    <section className="mx-auto max-w-md pb-20 pt-10 sm:pt-16">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display mt-4 text-[2rem] leading-tight sm:text-4xl">{title}</h1>
      {isDemo && (
        <div className="mt-6">
          <DemoNotice />
        </div>
      )}
      <div className="mt-10">{children}</div>
    </section>
  );
}

function SmallLinks({ children }: { children: ReactNode }) {
  return (
    <p className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-stone-300 pt-6 font-mono text-xs uppercase tracking-[0.16em]">
      {children}
    </p>
  );
}

function AlreadySignedIn() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <p className="text-lg leading-relaxed">
        <span className="font-sans text-base text-stone-600">{user?.email}</span>
        <br />
        이미 로그인되어 있어요.
      </p>
      <a
        href={MY_HREF}
        className="inline-block bg-ink px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-paper hover:bg-ink/85"
      >
        마이페이지로
      </a>
    </div>
  );
}

/* ---------- 로그인 ---------- */

export function LoginPage() {
  const { status, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError('이메일 주소를 확인해 주세요.');
    if (!password) return setError('비밀번호를 입력해 주세요.');
    setBusy(true);
    setError(null);
    const result = await signIn(email.trim(), password);
    setBusy(false);
    if (result.error) setError(result.error);
    else navigate(MY_HREF);
  };

  return (
    <AuthShell eyebrow="Log in" title="로그인">
      {status === 'signedIn' ? (
        <AlreadySignedIn />
      ) : (
        <>
          <form onSubmit={onSubmit} noValidate className="space-y-7">
            <Field label="이메일" htmlFor="login-email">
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="비밀번호" htmlFor="login-password">
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </Field>
            {error && <FormMessage tone="error">{error}</FormMessage>}
            <PrimaryButton disabled={busy}>{busy ? '로그인 중' : '로그인'}</PrimaryButton>
          </form>
          <SmallLinks>
            <a href={FORGOT_HREF} className="text-stone-600 hover:text-ink">
              비밀번호 찾기
            </a>
            <a href={SIGNUP_HREF} className="text-link">
              회원가입
            </a>
          </SmallLinks>
        </>
      )}
    </AuthShell>
  );
}

/* ---------- 회원가입 ---------- */

/** 회원가입을 닫아 두었을 때 (src/config.ts 의 SIGNUP_OPEN) */
function SignupClosed() {
  return (
    <AuthShell eyebrow="Sign up" title="회원가입 준비 중">
      <p className="text-[1.0625rem] leading-[1.9] text-stone-700">
        지금은 사이트를 준비하고 있어서 회원가입을 잠시 받지 않고 있어요. 원두와 로스터리, 칼럼은 로그인 없이 둘러볼 수
        있어요.
      </p>
      <SmallLinks>
        <a href={LOGIN_HREF} className="text-stone-600 hover:text-ink">
          로그인
        </a>
      </SmallLinks>
    </AuthShell>
  );
}

export function SignupPage() {
  if (!SIGNUP_OPEN) return <SignupClosed />;
  return <SignupForm />;
}

function SignupForm() {
  const { status, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [nickname, setNickname] = useState('');
  const [agreeAge, setAgreeAge] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeMarketing, setAgreeMarketing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const allAgreed = agreeAge && agreeTerms && agreePrivacy && agreeMarketing;
  const requiredAgreed = agreeAge && agreeTerms && agreePrivacy;
  const setAll = (v: boolean) => {
    setAgreeAge(v);
    setAgreeTerms(v);
    setAgreePrivacy(v);
    setAgreeMarketing(v);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError('이메일 주소를 확인해 주세요.');
    if (password.length < PASSWORD_MIN) return setError(`비밀번호는 ${PASSWORD_MIN}자 이상으로 입력해 주세요.`);
    if (password !== confirm) return setError('비밀번호 확인이 일치하지 않아요.');
    if (nickname.trim().length < 2) return setError('닉네임은 2자 이상으로 입력해 주세요.');
    if (!requiredAgreed) return setError('필수 항목에 동의해 주세요.');

    setBusy(true);
    setError(null);
    const result = await signUp({
      email: email.trim(),
      password,
      nickname: nickname.trim(),
      marketingOptIn: agreeMarketing,
    });
    setBusy(false);
    if (result.error) setError(result.error);
    else if (result.needsConfirmation) setSentTo(email.trim());
    else navigate(MY_HREF);
  };

  if (sentTo) {
    return (
      <AuthShell eyebrow="Sign up" title="메일을 확인해 주세요">
        <p className="text-[1.0625rem] leading-[1.9] text-stone-700">
          <span className="font-sans font-semibold text-ink">{sentTo}</span>로 인증 메일을 보냈어요. 메일의 링크를 누르면
          가입이 완료되고 바로 로그인돼요.
        </p>
        <p className="mt-4 font-sans text-sm text-stone-500">
          메일이 오지 않으면 스팸함을 확인하거나, 몇 분 뒤 다시 가입을 시도해 주세요.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow="Sign up" title="회원가입">
      {status === 'signedIn' ? (
        <AlreadySignedIn />
      ) : (
        <>
          <form onSubmit={onSubmit} noValidate className="space-y-7">
            <Field label="이메일" htmlFor="signup-email">
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="비밀번호" htmlFor="signup-password" hint={`${PASSWORD_MIN}자 이상`}>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="비밀번호 확인" htmlFor="signup-confirm">
              <input
                id="signup-confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="닉네임" htmlFor="signup-nickname" hint="사이트에서 표시될 이름이에요. 나중에 바꿀 수 있어요.">
              <input
                id="signup-nickname"
                type="text"
                autoComplete="nickname"
                maxLength={20}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className={inputClass}
              />
            </Field>

            <fieldset className="space-y-3 border border-stone-300 p-5">
              <legend className="sr-only">약관 동의</legend>
              <Checkbox id="agree-all" checked={allAgreed} onChange={setAll}>
                <span className="font-semibold text-ink">전체 동의</span>
              </Checkbox>
              <div className="space-y-3 border-t border-stone-200 pt-3">
                <Checkbox id="agree-age" checked={agreeAge} onChange={setAgreeAge}>
                  [필수] 만 14세 이상이에요
                </Checkbox>
                <Checkbox id="agree-terms" checked={agreeTerms} onChange={setAgreeTerms}>
                  [필수]{' '}
                  <a href={TERMS_HREF} target="_blank" rel="noopener noreferrer" className="text-link">
                    이용약관
                  </a>
                  에 동의해요
                </Checkbox>
                <Checkbox id="agree-privacy" checked={agreePrivacy} onChange={setAgreePrivacy}>
                  [필수]{' '}
                  <a href={PRIVACY_HREF} target="_blank" rel="noopener noreferrer" className="text-link">
                    개인정보 수집·이용
                  </a>
                  에 동의해요
                </Checkbox>
                <Checkbox id="agree-marketing" checked={agreeMarketing} onChange={setAgreeMarketing}>
                  [선택] 새 원두와 칼럼 소식을 이메일로 받을게요
                </Checkbox>
              </div>
            </fieldset>

            {error && <FormMessage tone="error">{error}</FormMessage>}
            <PrimaryButton disabled={busy || !requiredAgreed}>{busy ? '가입 중' : '가입하기'}</PrimaryButton>
          </form>
          <SmallLinks>
            <span className="text-stone-500">이미 회원이신가요?</span>
            <a href={LOGIN_HREF} className="text-link">
              로그인
            </a>
          </SmallLinks>
        </>
      )}
    </AuthShell>
  );
}

/* ---------- 비밀번호 찾기 (재설정 메일 요청) ---------- */

export function ForgotPasswordPage() {
  const { requestPasswordReset, isDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError('이메일 주소를 확인해 주세요.');
    setBusy(true);
    setError(null);
    const result = await requestPasswordReset(email.trim());
    setBusy(false);
    if (result.error) setError(result.error);
    else setSent(true);
  };

  return (
    <AuthShell eyebrow="Password" title="비밀번호 찾기">
      {sent ? (
        <div className="space-y-4">
          <FormMessage tone="success">
            {isDemo
              ? '샘플 모드라 실제 메일은 보내지 않았어요.'
              : '가입된 이메일이라면 비밀번호를 다시 설정하는 링크를 보냈어요. 메일의 링크를 눌러 새 비밀번호를 정해 주세요.'}
          </FormMessage>
          <a href={LOGIN_HREF} className="text-link inline-block font-mono text-xs uppercase tracking-[0.16em]">
            로그인으로 돌아가기
          </a>
        </div>
      ) : (
        <>
          <p className="mb-8 text-[1rem] leading-[1.9] text-stone-700">
            가입한 이메일을 입력하면 비밀번호를 다시 설정할 수 있는 링크를 보내 드려요.
          </p>
          <form onSubmit={onSubmit} noValidate className="space-y-7">
            <Field label="이메일" htmlFor="forgot-email">
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </Field>
            {error && <FormMessage tone="error">{error}</FormMessage>}
            <PrimaryButton disabled={busy}>{busy ? '보내는 중' : '재설정 링크 받기'}</PrimaryButton>
          </form>
          <SmallLinks>
            <a href={LOGIN_HREF} className="text-stone-600 hover:text-ink">
              로그인으로 돌아가기
            </a>
          </SmallLinks>
        </>
      )}
    </AuthShell>
  );
}

/* ---------- 새 비밀번호 설정 (메일 링크로 들어옴) ---------- */

export function ResetPasswordPage() {
  const { status, updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < PASSWORD_MIN) return setError(`비밀번호는 ${PASSWORD_MIN}자 이상으로 입력해 주세요.`);
    if (password !== confirm) return setError('비밀번호 확인이 일치하지 않아요.');
    setBusy(true);
    setError(null);
    const result = await updatePassword(password);
    setBusy(false);
    if (result.error) setError(result.error);
    else setDone(true);
  };

  return (
    <AuthShell eyebrow="Password" title="새 비밀번호 설정">
      {status === 'loading' && <div className="h-40 bg-sand/50" aria-busy="true" aria-label="확인하는 중" />}

      {status === 'signedOut' && (
        <div className="space-y-4">
          <FormMessage tone="error">
            링크가 만료됐거나, 재설정을 요청한 브라우저와 다른 곳에서 열었을 수 있어요. 요청한 브라우저에서 링크를 열거나
            메일을 다시 받아 주세요.
          </FormMessage>
          <a href={FORGOT_HREF} className="text-link inline-block font-mono text-xs uppercase tracking-[0.16em]">
            재설정 메일 다시 받기
          </a>
        </div>
      )}

      {status === 'signedIn' && done && (
        <div className="space-y-4">
          <FormMessage tone="success">비밀번호를 바꿨어요.</FormMessage>
          <a href={MY_HREF} className="text-link inline-block font-mono text-xs uppercase tracking-[0.16em]">
            마이페이지로
          </a>
        </div>
      )}

      {status === 'signedIn' && !done && (
        <form onSubmit={onSubmit} noValidate className="space-y-7">
          <Field label="새 비밀번호" htmlFor="reset-password" hint={`${PASSWORD_MIN}자 이상`}>
            <input
              id="reset-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="새 비밀번호 확인" htmlFor="reset-confirm">
            <input
              id="reset-confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
            />
          </Field>
          {error && <FormMessage tone="error">{error}</FormMessage>}
          <PrimaryButton disabled={busy}>{busy ? '저장 중' : '비밀번호 바꾸기'}</PrimaryButton>
        </form>
      )}
    </AuthShell>
  );
}
