import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchArticles } from '../data/articlesApi';
import { pickFeatured, sortArticles } from '../lib/articles';
import type { Article } from '../types';

type Status = 'loading' | 'error' | 'ready';

/** 칼럼은 원두 데이터와 따로 불러와서, 한쪽이 실패해도 다른 쪽 화면은 그대로 보입니다. */
export function useArticles() {
  const [status, setStatus] = useState<Status>('loading');
  const [raw, setRaw] = useState<Article[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    fetchArticles()
      .then((list) => {
        if (cancelled) return;
        setRaw(list);
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setErrorMessage(err instanceof Error ? err.message : '알 수 없는 오류');
        setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);
  const articles = useMemo(() => sortArticles(raw), [raw]);
  const featured = useMemo(() => pickFeatured(articles), [articles]);

  return { status, errorMessage, articles, featured, retry };
}
