import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

/** .env 에 실제 URL과 키가 들어 있을 때만 true (빈 값, 예시 문자열이면 false) */
export const isSupabaseConfigured = Boolean(url && anonKey && /^https?:\/\//.test(url));

/** 환경변수가 없으면 null → 목업 데이터를 사용합니다. */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string)
  : null;
