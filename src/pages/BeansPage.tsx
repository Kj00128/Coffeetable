import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { BeanCard } from '../components/BeanCard';
import { ErrorBox } from '../components/ErrorBox';
import { FilterPanel } from '../components/FilterPanel';
import { SearchBar } from '../components/SearchBar';
import { SortSelect } from '../components/SortSelect';
import type { useBeanExplorer } from '../hooks/useBeanExplorer';
import type { useCatalog } from '../hooks/useCatalog';

interface Props {
  catalog: ReturnType<typeof useCatalog>;
  explorer: ReturnType<typeof useBeanExplorer>;
}

/** 원두 목록: 검색, 필터, 정렬 */
export function BeansPage({ catalog, explorer }: Props) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  return (
    <>
      <section className="py-10 sm:py-12">
        <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">원두 둘러보기</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-stone-600">
          산지, 가공 방식, 배전도, 플레이버 노트로 여러 로스터리의 원두를 찾아 비교해 보세요. 구매는 각 로스터리
          공식몰에서 진행됩니다.
        </p>
        <div className="mt-6 max-w-2xl">
          <SearchBar value={explorer.query} onChange={explorer.setQuery} />
        </div>
      </section>

      {catalog.status === 'loading' && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="원두 목록을 불러오는 중">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-72 rounded bg-sand/60" />
          ))}
        </div>
      )}

      {catalog.status === 'error' && <ErrorBox message={catalog.errorMessage} onRetry={catalog.retry} />}

      {catalog.status === 'ready' && (
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
          <aside className="mb-6 lg:sticky lg:top-6 lg:mb-0 lg:self-start">
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              className="inline-flex items-center gap-2 rounded border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium lg:hidden"
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              필터
              {explorer.activeFilterCount > 0 && (
                <span className="rounded-full bg-accent px-1.5 text-xs font-semibold text-ink">
                  {explorer.activeFilterCount}
                </span>
              )}
            </button>

            <div className={`${filtersOpen ? 'mt-3 block' : 'hidden'} lg:mt-0 lg:block`}>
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
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-stone-300 pb-3">
              <p className="text-sm text-stone-600" aria-live="polite">
                원두 <span className="font-semibold text-ink">{explorer.results.length}</span>종
              </p>
              <SortSelect value={explorer.sort} onChange={explorer.setSort} />
            </div>

            {explorer.results.length > 0 ? (
              <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {explorer.results.map((bean) => (
                  <li key={bean.id} className="flex">
                    <BeanCard bean={bean} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded border border-dashed border-stone-300 px-6 py-16 text-center">
                <p className="font-semibold">조건에 맞는 원두가 없어요.</p>
                <p className="mt-1 text-sm text-stone-600">검색어를 줄이거나 필터를 해제해 보세요.</p>
                <button
                  type="button"
                  onClick={explorer.resetAll}
                  className="mt-5 rounded border border-ink px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-paper"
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
