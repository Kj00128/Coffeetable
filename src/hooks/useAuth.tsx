import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authRedirectUrl, supabase } from '../lib/supabase';
import type { AuthUser, Profile, ProfileUpdate } from '../types';

/**
 * 로그인 상태와 회원 프로필
 *
 * - Supabase 가 연결되어 있으면 Supabase Auth(이메일 + 비밀번호)를 사용합니다.
 * - 연결 전(샘플 모드)에는 화면을 미리 볼 수 있도록 '샘플 로그인'으로 동작합니다.
 *   아무 이메일로나 로그인되고, 정보는 이 브라우저에만 저장됩니다. 실제 계정이 아닙니다.
 */

type Status = 'loading' | 'signedOut' | 'signedIn';

/** 비밀번호 최소 길이 (Supabase 기본값 6자보다 엄격하게) */
export const PASSWORD_MIN = 8;

export interface AuthResult {
  error: string | null;
}

export interface SignUpInput {
  email: string;
  password: string;
  nickname: string;
  marketingOptIn: boolean;
}

interface AuthValue {
  status: Status;
  user: AuthUser | null;
  profile: Profile | null;
  /** 샘플 로그인 모드인지 (Supabase 미연결) */
  isDemo: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  /** needsConfirmation: 인증 메일을 확인해야 로그인이 완료됨 */
  signUp: (input: SignUpInput) => Promise<AuthResult & { needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  updateProfile: (patch: ProfileUpdate) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthValue | null>(null);

/** Supabase 오류 → 한국어 안내 */
function toKoreanError(error: { code?: string; message?: string } | null | undefined): string | null {
  if (!error) return null;
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();

  if (code === 'invalid_credentials' || message.includes('invalid login credentials'))
    return '이메일 또는 비밀번호가 맞지 않아요.';
  if (code === 'email_not_confirmed' || message.includes('email not confirmed'))
    return '이메일 인증을 먼저 완료해 주세요. 가입할 때 받은 메일의 링크를 눌러 주세요.';
  if (code === 'user_already_exists' || message.includes('already registered')) return '이미 가입된 이메일이에요.';
  if (code === 'weak_password' || message.includes('password should be'))
    return '비밀번호가 너무 쉬워요. 8자 이상으로 다른 조합을 써 주세요.';
  if (code === 'same_password') return '지금 쓰는 비밀번호와 다른 비밀번호를 입력해 주세요.';
  if (code.startsWith('over_') || message.includes('rate limit'))
    return '메일 발송 한도를 넘었어요. 한 시간쯤 뒤에 다시 시도해 주세요.';
  if (message.includes('not authorized') || code === 'email_address_not_authorized')
    return '이 이메일 주소로는 아직 메일을 보낼 수 없어요. (테스트 기간에는 운영자 이메일로만 가입할 수 있어요)';
  if (code === 'email_address_invalid' || message.includes('invalid format')) return '이메일 주소 형식을 확인해 주세요.';
  return '문제가 생겼어요. 잠시 후 다시 시도해 주세요.';
}

function emptyProfile(id: string, now: string): Profile {
  return {
    id,
    nickname: null,
    marketing_opt_in: false,
    preferred_roast_levels: [],
    preferred_processes: [],
    preferred_flavors: [],
    brew_methods: [],
    terms_agreed_at: now,
    created_at: now,
  };
}

function normalizeProfile(row: Partial<Profile> & { id: string }): Profile {
  const base = emptyProfile(row.id, row.created_at ?? new Date().toISOString());
  return {
    ...base,
    ...row,
    marketing_opt_in: Boolean(row.marketing_opt_in),
    preferred_roast_levels: row.preferred_roast_levels ?? [],
    preferred_processes: row.preferred_processes ?? [],
    preferred_flavors: row.preferred_flavors ?? [],
    brew_methods: row.brew_methods ?? [],
    terms_agreed_at: row.terms_agreed_at ?? null,
  };
}

/* ---------- 샘플 모드 저장소 ---------- */

const DEMO_USER_KEY = 'bean-index:demo-user';
const DEMO_PROFILE_KEY = 'bean-index:demo-profile';

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장이 막혀도 이번 방문 동안은 동작합니다.
  }
}

/* ---------- Provider ---------- */

export function AuthProvider({ children }: { children: ReactNode }) {
  const isDemo = !supabase;
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  // 1) 로그인 상태 불러오기 + 변화 구독
  useEffect(() => {
    if (!supabase) {
      const demoUser = readJson<AuthUser>(DEMO_USER_KEY);
      setUser(demoUser);
      setProfile(demoUser ? normalizeProfile(readJson<Profile>(DEMO_PROFILE_KEY) ?? { id: demoUser.id }) : null);
      setStatus(demoUser ? 'signedIn' : 'signedOut');
      return;
    }

    const client = supabase;
    const apply = (sessionUser: { id: string; email?: string | null; created_at: string } | null | undefined) => {
      setUser(sessionUser ? { id: sessionUser.id, email: sessionUser.email ?? '', created_at: sessionUser.created_at } : null);
      setStatus(sessionUser ? 'signedIn' : 'signedOut');
    };

    client.auth.getSession().then(({ data }) => apply(data.session?.user));

    // 이 콜백 안에서는 다른 Supabase 호출을 기다리지 않습니다 (공식 권장 사항).
    const { data } = client.auth.onAuthStateChange((_event, session) => apply(session?.user));
    return () => data.subscription.unsubscribe();
  }, []);

  // 2) 로그인한 회원의 프로필 불러오기 (없으면 만들기)
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!supabase || !userId) {
      if (supabase) setProfile(null);
      return;
    }
    const client = supabase;
    let cancelled = false;

    (async () => {
      const { data, error } = await client.from('profiles').select('*').eq('id', userId).maybeSingle();
      if (cancelled) return;
      if (data) {
        setProfile(normalizeProfile(data as Profile));
        return;
      }
      if (error) {
        // 테이블이 아직 없거나 권한 문제. 기본값으로 화면은 계속 보여줍니다.
        setProfile(emptyProfile(userId, new Date().toISOString()));
        return;
      }
      // 가입 트리거가 없던 시절 계정 등 프로필 행이 없으면 만들어 둡니다.
      const created = await client.from('profiles').insert({ id: userId }).select('*').single();
      if (!cancelled) setProfile(normalizeProfile((created.data as Profile | null) ?? { id: userId }));
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      const now = new Date().toISOString();
      const existing = readJson<AuthUser>(DEMO_USER_KEY);
      const demoUser: AuthUser = existing?.email === email ? existing : { id: 'demo-user', email, created_at: now };
      writeJson(DEMO_USER_KEY, demoUser);
      const demoProfile = normalizeProfile(readJson<Profile>(DEMO_PROFILE_KEY) ?? { id: demoUser.id, created_at: now });
      writeJson(DEMO_PROFILE_KEY, demoProfile);
      setUser(demoUser);
      setProfile(demoProfile);
      setStatus('signedIn');
      return { error: null };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: toKoreanError(error) };
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    if (!supabase) {
      const now = new Date().toISOString();
      const demoUser: AuthUser = { id: 'demo-user', email: input.email, created_at: now };
      const demoProfile: Profile = {
        ...emptyProfile(demoUser.id, now),
        nickname: input.nickname || null,
        marketing_opt_in: input.marketingOptIn,
      };
      writeJson(DEMO_USER_KEY, demoUser);
      writeJson(DEMO_PROFILE_KEY, demoProfile);
      setUser(demoUser);
      setProfile(demoProfile);
      setStatus('signedIn');
      return { error: null, needsConfirmation: false };
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        emailRedirectTo: authRedirectUrl('confirmed'),
        // 가입 트리거가 이 값으로 profiles 행을 만듭니다 (supabase/schema.sql 참고).
        data: { nickname: input.nickname, marketing_opt_in: input.marketingOptIn, terms_agreed: true },
      },
    });
    if (error) return { error: toKoreanError(error), needsConfirmation: false };
    // 이메일 인증을 켜 둔 상태에서 이미 가입된 이메일이면, Supabase 는 오류 대신 빈 identities 를 돌려줍니다.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { error: '이미 가입된 이메일이에요.', needsConfirmation: false };
    }
    return { error: null, needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) {
      writeJson(DEMO_USER_KEY, null);
      setUser(null);
      setProfile(null);
      setStatus('signedOut');
      return;
    }
    await supabase.auth.signOut();
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) return { error: null };
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: authRedirectUrl('recovery') });
    return { error: toKoreanError(error) };
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<AuthResult> => {
    if (!supabase) return { error: null };
    const { error } = await supabase.auth.updateUser({ password });
    return { error: toKoreanError(error) };
  }, []);

  const updateProfile = useCallback(
    async (patch: ProfileUpdate): Promise<AuthResult> => {
      if (!userId || !profile) return { error: '로그인이 필요해요.' };
      const next = { ...profile, ...patch };

      if (!supabase) {
        writeJson(DEMO_PROFILE_KEY, next);
        setProfile(next);
        return { error: null };
      }
      const { error } = await supabase
        .from('profiles')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', userId);
      if (error) return { error: '저장하지 못했어요. 잠시 후 다시 시도해 주세요.' };
      setProfile(next);
      return { error: null };
    },
    [userId, profile],
  );

  const value = useMemo<AuthValue>(
    () => ({ status, user, profile, isDemo, signIn, signUp, signOut, requestPasswordReset, updatePassword, updateProfile }),
    [status, user, profile, isDemo, signIn, signUp, signOut, requestPasswordReset, updatePassword, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth 는 AuthProvider 안에서 사용해야 합니다.');
  return value;
}
