import { useEffect, useLayoutEffect, useRef } from 'react';
import { BeanDetailPage } from './components/BeanDetailPage';
import { ErrorBox } from './components/ErrorBox';
import { Header } from './components/Header';
import { useBeanExplorer } from './hooks/useBeanExplorer';
import { useCatalog } from './hooks/useCatalog';
import { BEANS_HREF, ROASTERIES_HREF, useRoute } from './hooks/useRoute';
import { BeansPage } from './pages/BeansPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { HomePage } from './pages/HomePage';
import { RoasteriesPage } from './pages/RoasteriesPage';
import { RoasteryDetailPage } from './pages/RoasteryDetailPage';

function NotFound({ message, href, label }: { message: string; href: string; label: string }) {
  return (
    <div className="rounded border border-dashed border-stone-300 px-6 py-16 text-center">
      <p className="font-semibold">{message}</p>
      <p className="mt-1 text-sm text-stone-600">삭제되었거나 주소가 잘못되었을 수 있어요.</p>
      <a
        href={href}
        className="mt-5 inline-block rounded border border-ink px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-paper"
      >
        {label}
      </a>
    </div>
  );
}

/**
 * 앱 셸: 공통 상단 바와 푸터, 그리고 주소(route)에 따라 페이지를 바꿔 보여줍니다.
 * 검색·필터·정렬 상태는 여기서 들고 있어서, 상세 페이지에 다녀와도 유지됩니다.
 */
export default function App() {
  const catalog = useCatalog();
  const explorer = useBeanExplorer(catalog.beans);
  const route = useRoute();
  const listScroll = useRef({ beans: 0, roasteries: 0 });

  const beanId = route.name === 'bean' ? route.id : null;
  const roasteryId = route.name === 'roastery' ? route.id : null;
  const detailBean = beanId ? catalog.beans.find((b) => b.id === beanId) : undefined;
  const detailRoastery = roasteryId ? catalog.roasteries.find((r) => r.id === roasteryId) : undefined;
  const routeKey = beanId ?? roasteryId ?? route.name;

  // 목록 화면(원두, 로스터리)에서는 스크롤 위치를 기억해 두었다가, 상세에서 돌아오면 복원합니다.
  useEffect(() => {
    if (route.name !== 'beans' && route.name !== 'roasteries') return;
    const key = route.name;
    const onScroll = () => {
      listScroll.current[key] = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route.name]);

  useLayoutEffect(() => {
    const saved = listScroll.current;
    window.scrollTo(0, route.name === 'beans' || route.name === 'roasteries' ? saved[route.name] : 0);
    // 목록·상세 흐름을 벗어나면 기억해 둔 위치를 버립니다.
    if (route.name !== 'beans' && route.name !== 'bean') saved.beans = 0;
    if (route.name !== 'roasteries' && route.name !== 'roastery') saved.roasteries = 0;
  }, [routeKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen">
      {catalog.source === 'mock' && (
        <p className="bg-sand px-4 py-2 text-center text-xs text-ink">
          샘플 데이터를 보여주고 있어요. .env에 Supabase 정보를 입력하면 실제 데이터로 바뀝니다.
        </p>
      )}

      <Header route={route} />

      <main className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        {route.name === 'home' && <HomePage beans={catalog.beans} loading={catalog.status === 'loading'} />}

        {route.name === 'beans' && <BeansPage catalog={catalog} explorer={explorer} />}

        {route.name === 'bean' && (
          <div className="pt-4 sm:pt-6">
            {catalog.status === 'loading' && (
              <div className="h-96 rounded bg-sand/60" aria-busy="true" aria-label="원두 정보를 불러오는 중" />
            )}
            {catalog.status === 'error' && <ErrorBox message={catalog.errorMessage} onRetry={catalog.retry} />}
            {catalog.status === 'ready' &&
              (detailBean ? (
                <BeanDetailPage key={detailBean.id} bean={detailBean} />
              ) : (
                <NotFound message="원두를 찾을 수 없어요." href={BEANS_HREF} label="원두 목록으로 돌아가기" />
              ))}
          </div>
        )}

        {route.name === 'roasteries' && <RoasteriesPage catalog={catalog} view={route.view} />}

        {route.name === 'roastery' && (
          <div className="pt-4 sm:pt-6">
            {catalog.status === 'loading' && (
              <div className="h-96 rounded bg-sand/60" aria-busy="true" aria-label="로스터리 정보를 불러오는 중" />
            )}
            {catalog.status === 'error' && <ErrorBox message={catalog.errorMessage} onRetry={catalog.retry} />}
            {catalog.status === 'ready' &&
              (detailRoastery ? (
                <RoasteryDetailPage
                  key={detailRoastery.id}
                  roastery={detailRoastery}
                  beans={catalog.beans.filter((b) => b.roastery_id === detailRoastery.id)}
                />
              ) : (
                <NotFound
                  message="로스터리를 찾을 수 없어요."
                  href={ROASTERIES_HREF}
                  label="로스터리 목록으로 돌아가기"
                />
              ))}
          </div>
        )}

        {route.name === 'recipes' && (
          <ComingSoonPage
            title="레시피"
            description="원두별 추출 레시피를 공유하는 공간이에요. 마음에 드는 레시피를 찾아 따라 해 볼 수 있도록 준비하고 있어요."
          />
        )}
      </main>

      <footer className="border-t border-stone-300 px-4 py-6 text-center text-xs text-stone-500">
        가격과 재고는 각 로스터리 공식몰 기준이며 수시로 달라질 수 있어요.
      </footer>
    </div>
  );
}
