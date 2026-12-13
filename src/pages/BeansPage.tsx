import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Grid2x2, Grid3x3, SlidersHorizontal, Square } from 'lucide-react';
import { BeanCard } from '../components/BeanCard';
import { MiniBeanCard } from '../components/MiniBeanCard';
import { ErrorBox } from '../components/ErrorBox';
import { FilterPanel } from '../components/FilterPanel';
import { PageHeading } from '../components/PageHeading';
import { SearchBar } from '../components/SearchBar';
import { SortSelect } from '../components/SortSelect';
import type { useBeanExplorer } from '../hooks/useBeanExplorer';
import type { useCatalog } from '../hooks/useCatalog';
import { roasteryHref } from '../hooks/useRoute';
import type { BeanWithRoastery } from '../types';

interface Props {
  catalog: ReturnType<typeof useCatalog>;
  explorer: ReturnType<typeof useBeanExplorer>;
}

type CardSize = 'large' | 'medium' | 'small';

/** 카드 크기 선택은 이 브라우저에 기억해 둡니다. 기본은 중간. */
const CARD_SIZE_KEY = 'bean-index:bean-card-size-v2';

function loadCardSize(): CardSize {
  try {
    const saved = window.localStorage.getItem(CARD_SIZE_KEY);
    return saved === 'large' || saved === 'small' ? saved : 'medium';
  } catch {
    return 'medium';
  }
}

const GRID_CLASS: Record<CardSize, string> = {
  large: 'card-grid cg-lg grid gap-5 sm:grid-cols-2',
  medium: 'card-grid cg-md grid grid-cols-2 gap-3 md:grid-cols-3',
  small: 'card-grid cg-sm grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4',
};

function CardSizeToggle({ value, onChange }: { value: CardSize; onChange: (v: CardSize) => void }) {
  const items = [
    { key: 'large', label: '크게 보기', Icon: Square },
    { key: 'medium', label: '보통으로 보기', Icon: Grid2x2 },
    { key: 'small', label: '작게 보기', Icon: Grid3x3 },
  ] as const;

  return (
    <div role="group" aria-label="카드 크기" className="flex border border-stone-300">
      {items.map(({ key, label, Icon }) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          aria-label={label}
          title={label}
          onClick={() => onChange(key)}
          className={`p-1.5 transition-colors ${value === key ? 'bg-ink text-paper' : 'text-stone-500 hover:text-ink'}`}
        >
          <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

/** 같은 로스터리 원두끼리 묶습니다 (이미 로스터리 순으로 정렬된 목록을 받음). */
function groupByRoastery(beans: BeanWithRoastery[]) {
  const groups: { roastery: BeanWithRoastery['roastery']; beans: BeanWithRoastery[] }[] = [];
  for (const bean of beans) {
    const last = groups[groups.length - 1];
    if (last && last.roastery.id === bean.roastery.id) last.beans.push(bean);
    else groups.push({ roastery: bean.roastery, beans: [bean] });
  }
  return groups;
}

/** 로스터리별 보기에서 처음에 보여 줄 줄 수 */
const GROUP_ROWS = 2;

/**
 * 한 줄에 카드가 몇 개 들어가는지는 화면 폭에 따라 달라서, 실제 격자를 재서 알아냅니다.
 * 마지막으로 잰 값을 기억해 두어, 상세에서 돌아왔을 때 첫 화면부터 같은 높이로 그려지게 합니다
 * (그래야 스크롤 위치가 정확히 복원됩니다).
 */
const lastColumns: Partial<Record<CardSize, number>> = {};

function useGridColumns(cardSize: CardSize) {
  const ref = useRef<HTMLUListElement>(null);
  const [columns, setColumns] = useState(() => lastColumns[cardSize] ?? 2);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const count = getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
      lastColumns[cardSize] = count;
      setColumns(count);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cardSize]);

  return { ref, columns };
}

function BeanGrid({
  beans,
  cardSize,
  limitRows,
  expanded = false,
  onToggle,
}: {
  beans: BeanWithRoastery[];
  cardSize: CardSize;
  /** 지정하면 이 줄 수까지만 보여 주고 아래에 '더보기'를 붙입니다. */
  limitRows?: number;
  expanded?: boolean;
  onToggle?: () => void;
}) {
  const { ref, columns } = useGridColumns(cardSize);
  const limit = limitRows ? columns * limitRows : beans.length;
  const hidden = Math.max(0, beans.length - limit);
  const visible = expanded || hidden === 0 ? beans : beans.slice(0, limit);

  return (
    <>
      <ul ref={ref} className={GRID_CLASS[cardSize]}>
        {visible.map((bean) => (
          <li key={bean.id} className="flex">
            {cardSize === 'small' ? <MiniBeanCard bean={bean} /> : <BeanCard bean={bean} compact={cardSize === 'medium'} />}
          </li>
        ))}
      </ul>
      {hidden > 0 && onToggle && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 px-2 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-stone-500 hover:text-ink"
          >
            {expanded ? '접기' : `더보기 +${hidden}`}
            {expanded ? (
              <ChevronUp size={14} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </>
  );
}

/**
 * 원두 목록: 검색, 필터, 정렬
 * 아주 넓은 화면(xl)에서는 필터가 왼쪽 칸에 고정되고, 그보다 좁으면 버튼으로 펼칩니다.
 */
export function BeansPage({ catalog, explorer }: Props) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cardSize, setCardSize] = useState<CardSize>(loadCardSize);

  const changeCardSize = (size: CardSize) => {
    setCardSize(size);
    try {
      window.localStorage.setItem(CARD_SIZE_KEY, size);
    } catch {
      // 저장이 막혀도 이번 방문 동안은 동작합니다.
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="Beans"
        title="원두"
        description="산지, 가공 방식, 배전도, 플레이버 노트로 여러 로스터리의 원두를 찾아 비교해 보세요. 구매는 각 로스터리 공식몰에서 진행됩니다."
      />

      <div className="mb-12 max-w-2xl">
        <SearchBar value={explorer.query} onChange={explorer.setQuery} />
      </div>

      {catalog.status === 'loading' && (
        <div className={GRID_CLASS[cardSize]} aria-busy="true" aria-label="원두 목록을 불러오는 중">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-72 bg-sand/50" />
          ))}
        </div>
      )}

      {catalog.status === 'error' && <ErrorBox message={catalog.errorMessage} onRetry={catalog.retry} />}

      {catalog.status === 'ready' && (
        <div className="pb-16 xl:grid xl:grid-cols-[14rem_minmax(0,1fr)] xl:gap-10">
          <aside className="mb-8 xl:sticky xl:top-8 xl:mb-0 xl:self-start">
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              className="inline-flex items-center gap-2 border border-stone-300 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] hover:border-ink xl:hidden"
            >
              <SlidersHorizontal size={14} strokeWidth={1.5} aria-hidden="true" />
              필터
              {explorer.activeFilterCount > 0 && (
                <span className="bg-accent px-1.5 text-[0.6875rem] font-semibold text-ink">{explorer.activeFilterCount}</span>
              )}
            </button>

            <div className={`${filtersOpen ? 'mt-4 block' : 'hidden'} xl:mt-0 xl:block`}>
              <FilterPanel
                roasteries={explorer.roasteryOptions}
                processes={explorer.processOptions}
                roastLevels={explorer.roastLevelOptions}
                selectedRoasteryIds={explorer.roasteryIds}
                selectedProcesses={explorer.processes}
                selectedRoastLevels={explorer.roastLevels}
                onToggleRoastery={explorer.toggleRoastery}
                onToggleProcess={explorer.toggleProcess}
                onToggleRoastLevel={explorer.toggleRoastLevel}
                onReset={explorer.resetFilters}
                activeCount={explorer.activeFilterCount}
              />
            </div>
          </aside>

          <section aria-label="원두 목록">
            <div className="mb-6 flex items-center justify-between gap-3 border-b border-ink pb-3">
              <p className="eyebrow" aria-live="polite">
                원두 <span className="text-ink">{explorer.results.length}</span>종
              </p>
              <div className="flex items-center gap-4">
                <SortSelect value={explorer.sort} onChange={explorer.setSort} />
                <CardSizeToggle value={cardSize} onChange={changeCardSize} />
              </div>
            </div>

            {explorer.results.length > 0 && explorer.sort === 'roastery' ? (
              // 로스터리별 보기: 로스터리 이름 아래에 그 로스터리 원두를 모아서 보여 줍니다.
              <div className="space-y-12">
                {groupByRoastery(explorer.results).map(({ roastery, beans }) => (
                  <section
                    key={roastery.id}
                    id={`group-${roastery.id}-section`}
                    aria-labelledby={`group-${roastery.id}`}
                    style={{ scrollMarginTop: 'calc(var(--bar-h) + 1rem)' }}
                  >
                    <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-stone-300 pb-2">
                      <h2 id={`group-${roastery.id}`} className="min-w-0 truncate text-lg font-semibold sm:text-xl">
                        <a href={roasteryHref(roastery.id)} className="hover:text-accent-ink">
                          {roastery.name}
                        </a>
                        {roastery.region && (
                          <span className="ml-2 font-sans text-xs font-normal text-stone-500">{roastery.region}</span>
                        )}
                      </h2>
                      <a
                        href={roasteryHref(roastery.id)}
                        className="eyebrow shrink-0 hover:text-ink"
                      >
                        {beans.length}종 · 로스터리 보기
                      </a>
                    </div>
                    <BeanGrid
                      beans={beans}
                      cardSize={cardSize}
                      limitRows={GROUP_ROWS}
                      expanded={explorer.expandedRoasteries.includes(roastery.id)}
                      onToggle={() => {
                        const wasExpanded = explorer.expandedRoasteries.includes(roastery.id);
                        explorer.toggleExpandedRoastery(roastery.id);
                        // 접을 때 화면이 아래쪽에 남아 있으면 그 로스터리 제목으로 올려 줍니다.
                        if (wasExpanded) {
                          const section = document.getElementById(`group-${roastery.id}-section`);
                          if (section && section.getBoundingClientRect().top < 0) {
                            requestAnimationFrame(() => section.scrollIntoView({ block: 'start' }));
                          }
                        }
                      }}
                    />
                  </section>
                ))}
              </div>
            ) : explorer.results.length > 0 ? (
              <BeanGrid beans={explorer.results} cardSize={cardSize} />
            ) : (
              <div className="border border-dashed border-stone-300 px-6 py-16 text-center">
                <p className="text-lg">조건에 맞는 원두가 없어요.</p>
                <p className="mt-2 font-sans text-sm text-stone-600">검색어를 줄이거나 필터를 해제해 보세요.</p>
                <button
                  type="button"
                  onClick={explorer.resetAll}
                  className="mt-6 border border-ink px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] hover:bg-ink hover:text-paper"
                >
                  검색과 필터 초기화
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
