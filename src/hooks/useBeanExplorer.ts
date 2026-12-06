import { useMemo, useState } from 'react';
import { pricePer100g } from '../lib/format';
import { PROCESS_ORDER, ROAST_LEVELS, sortByOrder } from '../lib/options';
import type { BeanWithRoastery, SortKey } from '../types';

const toggleIn = (list: string[], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

const compare = (a: number, b: number) => (a === b ? 0 : a < b ? -1 : 1);

/** 어떤 정렬이든 품절 원두는 뒤로 보냅니다. '기본순'은 원래 데이터 순서를 유지합니다. */
function sortBeans(list: BeanWithRoastery[], sort: SortKey): BeanWithRoastery[] {
  const per100 = (b: BeanWithRoastery) =>
    pricePer100g(b.price, b.weight_g) ?? Number.POSITIVE_INFINITY;

  return [...list].sort((a, b) => {
    const availability = compare(a.is_available ? 0 : 1, b.is_available ? 0 : 1);
    if (availability !== 0) return availability;
    if (sort === 'price-asc') return compare(a.price, b.price);
    if (sort === 'per100g-asc') return compare(per100(a), per100(b));
    return 0;
  });
}

export function useBeanExplorer(beans: BeanWithRoastery[]) {
  const [query, setQuery] = useState('');
  const [roasteryIds, setRoasteryIds] = useState<string[]>([]);
  const [processes, setProcesses] = useState<string[]>([]);
  const [roastLevels, setRoastLevels] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>('default');

  // 필터 선택지는 실제 데이터에서 뽑습니다.
  const roasteryOptions = useMemo(() => {
    const map = new Map<string, string>();
    beans.forEach((b) => map.set(b.roastery.id, b.roastery.name));
    return [...map]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  }, [beans]);

  const processOptions = useMemo(
    () => sortByOrder([...new Set(beans.map((b) => b.process))], PROCESS_ORDER),
    [beans],
  );

  const roastLevelOptions = useMemo(
    () => sortByOrder([...new Set(beans.map((b) => b.roast_level))], ROAST_LEVELS),
    [beans],
  );

  const results = useMemo(() => {
    // 공백으로 나눈 모든 검색어가 (원두명 + 산지 + 플레이버 노트) 안에 있어야 일치합니다.
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

    const filtered = beans.filter((b) => {
      if (roasteryIds.length > 0 && !roasteryIds.includes(b.roastery_id)) return false;
      if (processes.length > 0 && !processes.includes(b.process)) return false;
      if (roastLevels.length > 0 && !roastLevels.includes(b.roast_level)) return false;
      if (tokens.length > 0) {
        const haystack = [b.name, b.origin, ...b.flavor_notes].join(' ').toLowerCase();
        if (!tokens.every((t) => haystack.includes(t))) return false;
      }
      return true;
    });

    return sortBeans(filtered, sort);
  }, [beans, query, roasteryIds, processes, roastLevels, sort]);

  const activeFilterCount = roasteryIds.length + processes.length + roastLevels.length;

  const resetFilters = () => {
    setRoasteryIds([]);
    setProcesses([]);
    setRoastLevels([]);
  };

  const resetAll = () => {
    resetFilters();
    setQuery('');
  };

  return {
    query,
    setQuery,
    sort,
    setSort,
    roasteryIds,
    processes,
    roastLevels,
    toggleRoastery: (id: string) => setRoasteryIds((prev) => toggleIn(prev, id)),
    toggleProcess: (v: string) => setProcesses((prev) => toggleIn(prev, v)),
    toggleRoastLevel: (v: string) => setRoastLevels((prev) => toggleIn(prev, v)),
    roasteryOptions,
    processOptions,
    roastLevelOptions,
    activeFilterCount,
    resetFilters,
    resetAll,
    results,
  };
}
