import { useEffect, useState, type MouseEvent } from 'react';

/**
 * 의존성 없는 간단한 해시 라우터
 *   #/              → 목록
 *   #/beans/<id>    → 원두 상세 페이지
 * 해시 주소는 서버 설정 없이도 정적 호스팅(Vercel 등)에서 새로고침과 링크 공유가 됩니다.
 */
export type Route = { name: 'list' } | { name: 'bean'; id: string };

export const LIST_HREF = '#/';
export const beanHref = (id: string) => `#/beans/${encodeURIComponent(id)}`;

function parseRoute(hash: string): Route {
  const match = /^#\/beans\/([^/?#]+)/.exec(hash);
  if (!match) return { name: 'list' };
  try {
    return { name: 'bean', id: decodeURIComponent(match[1]) };
  } catch {
    return { name: 'list' };
  }
}

let currentName: Route['name'] = parseRoute(window.location.hash).name;
let previousName: Route['name'] | null = null;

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

/** 목록에서 들어왔다면 브라우저의 '뒤로 가기'로 돌아가 필터와 스크롤 위치를 그대로 유지합니다. */
export function backToList(event: MouseEvent<HTMLAnchorElement>) {
  if (previousName === 'list') {
    event.preventDefault();
    window.history.back();
  }
}
