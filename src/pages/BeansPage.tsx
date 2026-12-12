import { useState } from 'react';
import { Grid2x2, Grid3x3, SlidersHorizontal, Square } from 'lucide-react';
import { BeanCard } from '../components/BeanCard';
import { MiniBeanCard } from '../components/MiniBeanCard';
import { ErrorBox } from '../components/ErrorBox';
import { FilterPanel } from '../components/FilterPanel';
import { PageHeading } from '../components/PageHeading';
import { SearchBar } from '../components/SearchBar';
import { SortSelect } from '../components/SortSelect';
import type { useBeanExplorer } from '../hooks/useBeanExplorer';
import type { useCatalog } from '../hooks/useCatalog';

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
  large: 'grid gap-5 sm:grid-cols-2 2xl:grid-cols-3',
  medium: 'grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4',
  small: 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6',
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
        <div className="grid gap-5 sm:grid-cols-2" aria-busy="true" aria-label="원두 목록을 불러오는 중">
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
                <span className="bg-accent px-1.5 text-[11px] font-semibold text-ink">{explorer.activeFilterCount}</span>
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

            {explorer.results.length > 0 ? (
              <ul className={GRID_CLASS[cardSize]}>
                {explorer.results.map((bean) => (
                  <li key={bean.id} className="flex">
                    {cardSize === 'small' ? (
                      <MiniBeanCard bean={bean} />
                    ) : (
                      <BeanCard bean={bean} compact={cardSize === 'medium'} />
                    )}
                  </li>
                ))}
              </ul>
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
