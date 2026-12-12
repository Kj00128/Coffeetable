import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
// Supabase 의 Connect 창은 PUBLISHABLE_KEY 라는 이름을 쓰고, 예전 안내는 ANON_KEY 를 씁니다. 둘 다 받습니다.
const anonKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY)?.trim();

/** .env 에 실제 URL과 키가 들어 있을 때만 true (빈 값, 예시 문자열이면 false) */
export const isSupabaseConfigured = Boolean(url && anonKey && /^https?:\/\//.test(url));

/**
 * 환경변수가 없으면 null → 목업 데이터와 샘플 로그인을 사용합니다.
 *
 * 로그인 메일(가입 인증, 비밀번호 재설정)의 링크는 '?code=...' 형태(PKCE)로 돌아오게 했습니다.
 * 이 사이트는 주소의 '#' 뒤를 페이지 이동에 쓰기 때문에, '#access_token=...' 형태로 돌아오면
 * 페이지 주소와 섞여 버리기 때문입니다.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/** 메일 링크나 소셜 로그인 후 돌아올 주소. 'auth' 값으로 어떤 이유로 돌아왔는지 구분합니다. */
export type AuthReturn = 'confirmed' | 'recovery';

export function authRedirectUrl(kind: AuthReturn): string {
  return `${window.location.origin}${window.location.pathname}?auth=${kind}`;
}

/** 돌아온 주소에서 'auth' 값을 읽고 주소창에서는 지웁니다. 앱 시작 시 한 번만 호출하세요. */
export function consumeAuthReturn(): AuthReturn | null {
  const url = new URL(window.location.href);
  const kind = url.searchParams.get('auth');
  if (kind !== 'confirmed' && kind !== 'recovery') return null;
  url.searchParams.delete('auth');
  window.history.replaceState(window.history.state, '', url.toString());
  return kind;
}
