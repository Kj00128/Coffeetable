import { useMemo, useState } from 'react';
import { List, Map as MapIcon } from 'lucide-react';
import { ErrorBox } from '../components/ErrorBox';
import { PageHeading } from '../components/PageHeading';
import { RoasteryCard } from '../components/RoasteryCard';
import { RoasteryMap, type MapPoint } from '../components/RoasteryMap';
import type { useCatalog } from '../hooks/useCatalog';
import { ROASTERIES_HREF, ROASTERIES_MAP_HREF, replaceRoute, roasteryHref } from '../hooks/useRoute';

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
    <div role="group" aria-label="보기 방식" className="inline-flex border border-ink">
      {items.map(({ key, label, href, Icon }) => (
        <a
          key={key}
          href={href}
          onClick={replaceRoute}
          aria-current={view === key ? 'true' : undefined}
          className={`inline-flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] transition-colors ${
            view === key ? 'bg-ink text-paper' : 'text-stone-700 hover:text-ink'
          }`}
        >
          <Icon size={14} strokeWidth={1.5} aria-hidden="true" />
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
      <PageHeading
        eyebrow="Roasteries"
        title="로스터리"
        description="스페셜티 로스터리를 목록이나 지도로 둘러보고, 각 로스터리의 원두를 확인해 보세요."
        aside={<ViewToggle view={view} />}
      />

      {catalog.status === 'loading' && (
        <div className="card-grid cg-md grid grid-cols-2 gap-3 md:grid-cols-3" aria-busy="true" aria-label="로스터리를 불러오는 중">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-40 bg-sand/50" />
          ))}
        </div>
      )}

      {catalog.status === 'error' && <ErrorBox message={catalog.errorMessage} onRetry={catalog.retry} />}

      {catalog.status === 'ready' && roasteries.length === 0 && (
        <div className="border border-dashed border-stone-300 px-6 py-16 text-center">
          <p className="text-lg">아직 등록된 로스터리가 없어요.</p>
        </div>
      )}

      {catalog.status === 'ready' && roasteries.length > 0 && view === 'list' && (
        <section aria-label="로스터리 목록" className="pb-16">
          <p className="eyebrow mb-6 border-b border-ink pb-3" aria-live="polite">
            로스터리 <span className="text-ink">{roasteries.length}</span>곳
          </p>
          <ul className="card-grid cg-md grid grid-cols-2 gap-3 md:grid-cols-3">
            {roasteries.map((r) => (
              <li key={r.id} className="flex">
                <RoasteryCard roastery={r} beanCount={beanCounts.get(r.id) ?? 0} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {catalog.status === 'ready' && roasteries.length > 0 && view === 'map' && (
        <section aria-label="로스터리 지도" className="pb-16">
          <p className="mb-6 border-b border-ink pb-3 font-sans text-sm text-stone-600">
            지도의 핀이나 목록을 눌러 로스터리를 확인해 보세요.
          </p>

          {points.length > 0 ? (
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_19rem]">
              <div className="relative isolate h-[55vh] min-h-[22rem] overflow-hidden border border-stone-300 xl:h-[34rem]">
                <RoasteryMap points={points} selectedId={selectedId} onSelect={setSelectedId} />
              </div>

              <ul className="border-t border-stone-300 xl:max-h-[34rem] xl:overflow-y-auto">
                {located.map((r) => {
                  const selected = r.id === selectedId;
                  return (
                    <li key={r.id} className={`border-b border-stone-300 ${selected ? 'bg-sand/40' : ''}`}>
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSelectedId(r.id)}
                        className="flex w-full items-center justify-between gap-3 px-2 py-4 text-left"
                      >
                        <span className="min-w-0">
                          <span className={`block text-[1.0625rem] ${selected ? 'italic' : ''}`}>{r.name}</span>
                          <span className="eyebrow mt-1 block text-[0.625rem]">{r.region}</span>
                        </span>
                        <span className="shrink-0 font-mono text-xs text-stone-600">
                          원두 <span className="tabular-nums">{beanCounts.get(r.id) ?? 0}</span>종
                        </span>
                      </button>

                      {selected && (
                        <div className="px-2 pb-5">
                          <p className="text-[0.9375rem] leading-[1.8] text-stone-700">{r.description}</p>
                          {r.address && <p className="mt-2 font-sans text-xs text-stone-600">{r.address}</p>}
                          <a
                            href={roasteryHref(r.id)}
                            className="text-link mt-4 inline-block font-mono text-xs uppercase tracking-[0.16em]"
                          >
                            로스터리 보기
                          </a>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div className="border border-dashed border-stone-300 px-6 py-16 text-center">
              <p className="text-lg">지도에 표시할 위치 정보가 아직 없어요.</p>
              <p className="mt-2 font-sans text-sm text-stone-600">목록 보기에서 로스터리를 확인할 수 있어요.</p>
            </div>
          )}

          {points.length > 0 && unlocatedCount > 0 && (
            <p className="mt-4 font-sans text-sm text-stone-600">
              위치 정보가 없는 로스터리 {unlocatedCount}곳은 목록 보기에서 확인할 수 있어요.
            </p>
          )}
        </section>
      )}
    </>
  );
}
