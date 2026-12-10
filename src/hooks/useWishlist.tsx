import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

/**
 * 찜한 원두 (원두 id 목록, 최근 찜이 앞)
 *
 * - 로그인 전, 또는 샘플 모드: 이 브라우저(localStorage)에 저장
 * - Supabase 로그인 후: wishlists 테이블에 저장해서 다른 기기에서도 보임.
 *   로그인 전에 찜해 둔 원두는 로그인할 때 계정으로 옮겨 담습니다.
 */
const STORAGE_KEY = 'bean-index:wishlist';

function loadLocal(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function saveLocal(ids: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // 사생활 보호 모드 등으로 저장이 막혀도 화면은 계속 동작합니다.
  }
}

interface WishlistValue {
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  /** 계정에 저장 중인지 (false 면 이 브라우저에만 저장) */
  synced: boolean;
}

const WishlistContext = createContext<WishlistValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, isDemo } = useAuth();
  const remoteUserId = supabase && !isDemo && user ? user.id : null;
  const [ids, setIds] = useState<string[]>(loadLocal);
  const idsRef = useRef(ids);
  idsRef.current = ids;

  // 로그인/로그아웃 시 저장 위치 전환
  useEffect(() => {
    if (!supabase || !remoteUserId) {
      setIds(loadLocal());
      return;
    }
    const client = supabase;
    let cancelled = false;

    (async () => {
      const { data, error } = await client
        .from('wishlists')
        .select('bean_id, created_at')
        .order('created_at', { ascending: false });
      if (cancelled || error) return;

      const remote = (data ?? []).map((row: { bean_id: string }) => row.bean_id);
      const local = loadLocal().filter((id) => !remote.includes(id));

      if (local.length > 0) {
        const { error: insertError } = await client
          .from('wishlists')
          .upsert(
            local.map((bean_id) => ({ user_id: remoteUserId, bean_id })),
            { onConflict: 'user_id,bean_id', ignoreDuplicates: true },
          );
        // 옮겨 담은 뒤에는 브라우저 목록을 비워 다음 로그인 때 다시 옮기지 않습니다.
        if (!insertError) saveLocal([]);
      }
      if (!cancelled) setIds([...local, ...remote]);
    })();

    return () => {
      cancelled = true;
    };
  }, [remoteUserId]);

  // 로그인 전에는 다른 탭에서 바꾼 찜도 반영
  useEffect(() => {
    if (remoteUserId) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setIds(loadLocal());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [remoteUserId]);

  const toggle = useCallback(
    (id: string) => {
      const before = idsRef.current;
      const adding = !before.includes(id);
      const next = adding ? [id, ...before] : before.filter((v) => v !== id);
      setIds(next);

      if (!supabase || !remoteUserId) {
        saveLocal(next);
        return;
      }
      // 화면은 먼저 바꾸고, 저장에 실패하면 되돌립니다.
      const request = adding
        ? supabase.from('wishlists').insert({ user_id: remoteUserId, bean_id: id })
        : supabase.from('wishlists').delete().eq('user_id', remoteUserId).eq('bean_id', id);
      Promise.resolve(request).then(({ error }: { error: unknown }) => {
        if (error) setIds(before);
      });
    },
    [remoteUserId],
  );

  const value = useMemo<WishlistValue>(() => {
    const set = new Set(ids);
    return { ids, has: (id) => set.has(id), toggle, synced: Boolean(remoteUserId) };
  }, [ids, toggle, remoteUserId]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistValue {
  const value = useContext(WishlistContext);
  if (!value) throw new Error('useWishlist 는 WishlistProvider 안에서 사용해야 합니다.');
  return value;
}
