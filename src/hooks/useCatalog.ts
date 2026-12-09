import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchCatalog } from '../data/catalogApi';
import type { BeanWithRoastery, CatalogData } from '../types';

type Status = 'loading' | 'error' | 'ready';

export function useCatalog() {
  const [status, setStatus] = useState<Status>('loading');
  const [data, setData] = useState<CatalogData | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    fetchCatalog()
      .then((result) => {
        if (cancelled) return;
        setData(result);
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

  // 원두에 로스터리 정보를 붙입니다. 로스터리를 찾을 수 없는 원두는 제외합니다.
  const beans = useMemo<BeanWithRoastery[]>(() => {
    if (!data) return [];
    const byId = new Map(data.roasteries.map((r) => [r.id, r]));
    return data.beans.flatMap((bean) => {
      const roastery = byId.get(bean.roastery_id);
      return roastery ? [{ ...bean, roastery }] : [];
    });
  }, [data]);

  return { status, errorMessage, roasteries: data?.roasteries ?? [], beans, source: data?.source ?? null, retry };
}
