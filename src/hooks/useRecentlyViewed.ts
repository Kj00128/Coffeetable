import { useCallback, useState } from 'react';

/** 최근 본 원두 (이 브라우저에만 저장, 최대 12개, 최근이 앞) */
const STORAGE_KEY = 'bean-index:recently-viewed';
const LIMIT = 12;

function load(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

/** 원두 상세 페이지에서 호출합니다. */
export function recordRecentlyViewed(beanId: string) {
  try {
    const next = [beanId, ...load().filter((id) => id !== beanId)].slice(0, LIMIT);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 저장이 막혀도 괜찮습니다.
  }
}

export function useRecentlyViewed() {
  const [ids, setIds] = useState<string[]>(load);
  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // 무시
    }
    setIds([]);
  }, []);
  return { ids, clear };
}
