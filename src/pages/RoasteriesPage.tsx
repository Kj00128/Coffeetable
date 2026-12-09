import { useMemo, useState } from 'react';
import { List, Map as MapIcon } from 'lucide-react';
import { ErrorBox } from '../components/ErrorBox';
import { RoasteryCard } from '../components/RoasteryCard';
import { RoasteryMap, type MapPoint } from '../components/RoasteryMap';
import type { useCatalog } from '../hooks/useCatalog';
import { ROASTERIES_HREF, ROASTERIES_MAP_HREF, replaceHash, roasteryHref } from '../hooks/useRoute';

interface Props {
  catalog: ReturnType<typeof useCatalog>;
  view: 'list' | 'map';
}

/** 목록 / 지도 전환. 주소(#/roasteries?view=map)에 반영되어 새로고침과 공유 후에도 유지됩니다. */
function ViewToggle({ view }: { view: 'list' | 'map' }) {
  const items = [
    { key: 'list', label: '목록', href: ROASTERIES_HREF, Icon: List },
    { key: 'map', label: '지도', href: ROASTERIES_MAP_HREF, Icon: MapIcon },
  ] as const;

  return (
    <div role="group" aria-label="보기 방식" className="inline-flex rounded border border-stone-300 bg-white p-0.5">
      {items.map(({ key, label, href, Icon }) => (
        <a
          key={key}
          href={href}
          onClick={replaceHash}
          aria-current={view === key ? 'true' : undefined}
          className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-sm font-medium transition-colors ${
            view === key ? 'bg-ink text-paper' : 'text-stone-700 hover:text-ink'
          }`}
        >
          <Icon size={15} aria-hidden="true" />
          {label}
        </a>
      ))}
    </div>
  );
}

/** 로스터리 목록 (목록형 / 지도형) */
export function RoasteriesPage({ catalog, view }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { roasteries, beans } = catalog;

  const beanCounts = useMemo(() => {
    const counts = new Map<string, number>();
    beans.forEach((b) => counts.set(b.roastery_id, (counts.get(b.roastery_id) ?? 0) + 1));
    return counts;
  }, [beans]);

  const located = useMemo(
    () => roasteries.filter((r) => r.latitude !== null && r.longitude !== null),
    [roasteries],
  );

  const points = useMemo<MapPoint[]>(
    () =>
      located.map((r) => ({
        id: r.id,
        name: r.name,
        latitude: r.latitude as number,
        longitude: r.longitude as number,
      })),
    [located],
  );

  const unlocatedCount = roasteries.length - located.length;

  return (
    <>
      <section className="flex flex-wrap items-end justify-between gap-4 py-10 sm:py-12">
        <div>
          <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">로스터리</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-stone-600">
            국내 스페셜티 로스터리를 목록이나 지도로 둘러보고, 각 로스터리의 원두를 확인해 보세요.
          </p>
        </div>
        <ViewToggle view={view} />
      </section>

      {catalog.status === 'loading' && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="로스터리를 불러오는 중">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-48 rounded bg-sand/60" />
          ))}
        </div>
      )}

      {catalog.status === 'error' && <ErrorBox message={catalog.errorMessage} onRetry={catalog.retry} />}

      {catalog.status === 'ready' && roasteries.length === 0 && (
        <div className="rounded border border-dashed border-stone-300 px-6 py-16 text-center">
          <p className="font-semibold">아직 등록된 로스터리가 없어요.</p>
        </div>
      )}

      {catalog.status === 'ready' && roasteries.length > 0 && view === 'list' && (
        <section aria-label="로스터리 목록">
          <p className="mb-4 border-b border-stone-300 pb-3 text-sm text-stone-600" aria-live="polite">
            로스터리 <span className="font-semibold text-ink">{roasteries.length}</span>곳
          </p>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {roasteries.map((r) => (
              <li key={r.id} className="flex">
                <RoasteryCard roastery={r} beanCount={beanCounts.get(r.id) ?? 0} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {catalog.status === 'ready' && roasteries.length > 0 && view === 'map' && (
        <section aria-label="로스터리 지도">
          <p className="mb-4 border-b border-stone-300 pb-3 text-sm text-stone-600">
            지도의 핀이나 오른쪽 목록을 눌러 로스터리를 확인해 보세요.
          </p>

          {points.length > 0 ? (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="relative isolate h-[55vh] min-h-[22rem] overflow-hidden rounded border border-stone-300 lg:h-[34rem]">
                <RoasteryMap points={points} selectedId={selectedId} onSelect={setSelectedId} />
              </div>

              <ul className="space-y-2 lg:max-h-[34rem] lg:overflow-y-auto">
                {located.map((r) => {
                  const selected = r.id === selectedId;
                  return (
                    <li
                      key={r.id}
                      className={`rounded border bg-white ${selected ? 'border-ink' : 'border-stone-300'}`}
                    >
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSelectedId(r.id)}
                        className="flex w-full items-center justify-between gap-3 p-4 text-left"
                      >
                        <span className="min-w-0">
                          <span className="block font-serif text-base font-semibold">{r.name}</span>
                          <span className="mt-0.5 block text-xs text-stone-600">{r.region}</span>
                        </span>
                        <span className="shrink-0 text-xs text-stone-600">
                          원두 <span className="tabular-nums">{beanCounts.get(r.id) ?? 0}</span>종
                        </span>
                      </button>

                      {selected && (
                        <div className="border-t border-stone-200 px-4 pb-4 pt-3">
                          <p className="text-sm leading-relaxed text-stone-700">{r.description}</p>
                          {r.address && <p className="mt-2 text-xs text-stone-600">{r.address}</p>}
                          <a
                            href={roasteryHref(r.id)}
                            className="mt-3 inline-block text-sm font-medium text-accent-ink underline underline-offset-2 hover:text-ink"
                          >
                            로스터리 자세히 보기
                          </a>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div className="rounded border border-dashed border-stone-300 px-6 py-16 text-center">
              <p className="font-semibold">지도에 표시할 위치 정보가 아직 없어요.</p>
              <p className="mt-1 text-sm text-stone-600">목록 보기에서 로스터리를 확인할 수 있어요.</p>
            </div>
          )}

          {points.length > 0 && unlocatedCount > 0 && (
            <p className="mt-4 text-sm text-stone-600">
              위치 정보가 없는 로스터리 {unlocatedCount}곳은 목록 보기에서 확인할 수 있어요.
            </p>
          )}
        </section>
      )}
    </>
  );
}
