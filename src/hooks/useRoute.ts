import { useEffect, useState, type MouseEvent } from 'react';

/**
 * 의존성 없는 간단한 해시 라우터
 *   #/                 메인(홈)
 *   #/beans            원두 목록
 *   #/beans/<id>       원두 상세
 *   #/roasteries       로스터리·카페 소개
 *   #/recipes          레시피 공유
 * 해시 주소는 서버 설정 없이도 정적 호스팅(Vercel 등)에서 새로고침과 링크 공유가 됩니다.
 * 새 페이지를 만들 때는 Route 타입, parseRoute, 아래 HREF 상수에 한 줄씩 추가하면 됩니다.
 */
export type Route =
  | { name: 'home' }
  | { name: 'beans' }
  | { name: 'bean'; id: string }
  | { name: 'roasteries' }
  | { name: 'recipes' };

export const HOME_HREF = '#/';
export const BEANS_HREF = '#/beans';
export const ROASTERIES_HREF = '#/roasteries';
export const RECIPES_HREF = '#/recipes';
export const beanHref = (id: string) => `#/beans/${encodeURIComponent(id)}`;

function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '').split(/[?#]/)[0].replace(/\/+$/, '');

  const bean = /^\/beans\/([^/]+)$/.exec(path);
  if (bean) {
    try {
      return { name: 'bean', id: decodeURIComponent(bean[1]) };
    } catch {
      return { name: 'home' };
    }
  }

  switch (path) {
    case '/beans':
      return { name: 'beans' };
    case '/roasteries':
      return { name: 'roasteries' };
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

/** 원두 목록에서 들어왔다면 브라우저의 '뒤로 가기'로 돌아가 필터와 스크롤 위치를 그대로 유지합니다. */
export function backToList(event: MouseEvent<HTMLAnchorElement>) {
  if (previousName === 'beans') {
    event.preventDefault();
    window.history.back();
  }
}
