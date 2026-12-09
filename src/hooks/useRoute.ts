import { useEffect, useState, type MouseEvent } from 'react';

/**
 * 의존성 없는 간단한 해시 라우터
 *   #/                         메인(홈)
 *   #/beans                    원두 목록
 *   #/beans/<id>               원두 상세
 *   #/roasteries               로스터리 목록 보기
 *   #/roasteries?view=map      로스터리 지도 보기
 *   #/roasteries/<id>          로스터리 상세
 *   #/recipes                  레시피 공유
 * 해시 주소는 서버 설정 없이도 정적 호스팅(Vercel 등)에서 새로고침과 링크 공유가 됩니다.
 * 새 페이지를 만들 때는 Route 타입, parseRoute, 아래 HREF 상수에 한 줄씩 추가하면 됩니다.
 */
export type Route =
  | { name: 'home' }
  | { name: 'beans' }
  | { name: 'bean'; id: string }
  | { name: 'roasteries'; view: 'list' | 'map' }
  | { name: 'roastery'; id: string }
  | { name: 'recipes' };

export const HOME_HREF = '#/';
export const BEANS_HREF = '#/beans';
export const ROASTERIES_HREF = '#/roasteries';
export const ROASTERIES_MAP_HREF = '#/roasteries?view=map';
export const RECIPES_HREF = '#/recipes';
export const beanHref = (id: string) => `#/beans/${encodeURIComponent(id)}`;
export const roasteryHref = (id: string) => `#/roasteries/${encodeURIComponent(id)}`;

function decodeId(raw: string): string | null {
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

function parseRoute(hash: string): Route {
  const [rawPath, rawQuery = ''] = hash.replace(/^#/, '').split('?');
  const path = rawPath.replace(/\/+$/, '');
  const query = new URLSearchParams(rawQuery.split('#')[0]);

  const bean = /^\/beans\/([^/]+)$/.exec(path);
  if (bean) {
    const id = decodeId(bean[1]);
    return id ? { name: 'bean', id } : { name: 'home' };
  }

  const roastery = /^\/roasteries\/([^/]+)$/.exec(path);
  if (roastery) {
    const id = decodeId(roastery[1]);
    return id ? { name: 'roastery', id } : { name: 'home' };
  }

  switch (path) {
    case '/beans':
      return { name: 'beans' };
    case '/roasteries':
      return { name: 'roasteries', view: query.get('view') === 'map' ? 'map' : 'list' };
    case '/recipes':
      return { name: 'recipes' };
    default:
      return { name: 'home' };
  }
}

let currentName: Route['name'] = parseRoute(window.location.hash).name;
let previousName: Route['name'] | null = null;

/** App에서 한 번만 호출하세요. 다른 컴포넌트에는 route를 props로 내려줍니다. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));

  useEffect(() => {
    // 목록 스크롤 위치는 App에서 직접 복원합니다.
    window.history.scrollRestoration = 'manual';

    const onHashChange = () => {
      const next = parseRoute(window.location.hash);
      previousName = currentName;
      currentName = next.name;
      setRoute(next);
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}

/** 해당 목록에서 들어왔다면 브라우저의 '뒤로 가기'로 돌아가 필터와 스크롤 위치를 그대로 유지합니다. */
function goBackIfFrom(name: Route['name']) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (previousName === name) {
      event.preventDefault();
      window.history.back();
    }
  };
}

export const backToList = goBackIfFrom('beans');
export const backToRoasteries = goBackIfFrom('roasteries');

/** 목록/지도 전환처럼 뒤로 가기 기록을 쌓지 않고 주소만 바꿀 때 사용합니다. */
export function replaceHash(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  window.location.replace(event.currentTarget.getAttribute('href') ?? HOME_HREF);
}
