import { useCallback, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { BeanCard } from './components/BeanCard';
import { BeanDetailModal } from './components/BeanDetailModal';
import { FilterPanel } from './components/FilterPanel';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { SortSelect } from './components/SortSelect';
import { useBeanExplorer } from './hooks/useBeanExplorer';
import { useCatalog } from './hooks/useCatalog';
import type { BeanWithRoastery } from './types';

export default function App() {
  const catalog = useCatalog();
  const explorer = useBeanExplorer(catalog.beans);
  const [selected, setSelected] = useState<BeanWithRoastery | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const closeModal = useCallback(() => setSelected(null), []);

  return (
    <div className="min-h-screen">
      {catalog.source === 'mock' && (
        <p className="border-b border-stone-300 bg-stone-200/60 px-4 py-2 text-center text-xs text-stone-700">
          샘플 데이터를 보여주고 있어요. .env에 Supabase 정보를 입력하면 실제 데이터로 바뀝니다.
        </p>
      )}

      <Header />

      <main className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <section className="py-10 sm:py-14">
          <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
            국내 스페셜티 원두,
            <br />
            한곳에서 비교하세요
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-stone-600">
            여러 로스터리의 원두를 산지, 가공 방식, 배전도, 플레이버 노트로 찾아볼 수 있어요. 구매는 각 로스터리의
            공식몰에서 진행됩니다.
          </p>
          <div className="mt-6 max-w-2xl">
            <SearchBar value={explorer.query} onChange={explorer.setQuery} />
          </div>
        </section>

        {catalog.status === 'loading' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="원두 목록을 불러오는 중">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-72 rounded border border-stone-200 bg-stone-200/50" />
            ))}
          </div>
        )}

        {catalog.status === 'error' && (
          <div className="rounded border border-stone-300 bg-white p-6">
            <p className="font-semibold">원두 목록을 불러오지 못했어요.</p>
            <p className="mt-1 text-sm text-stone-600">
              Supabase 연결 정보와 테이블 읽기 권한(RLS 정책)을 확인한 뒤 다시 시도해 주세요.
            </p>
            <p className="mt-2 break-all text-xs text-stone-500">{catalog.errorMessage}</p>
            <button
              type="button"
              onClick={catalog.retry}
              className="mt-4 rounded bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-stone-700"
            >
              다시 시도
            </button>
          </div>
        )}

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
                  <span className="rounded-full bg-ink px-1.5 text-xs text-paper">{explorer.activeFilterCount}</span>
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
                      <BeanCard bean={bean} onSelect={setSelected} />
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
      </main>

      <footer className="border-t border-stone-300 px-4 py-6 text-center text-xs text-stone-500">
        가격과 재고는 각 로스터리 공식몰 기준이며 수시로 달라질 수 있어요.
      </footer>

      {selected && <BeanDetailModal key={selected.id} bean={selected} onClose={closeModal} />}
    </div>
  );
}
