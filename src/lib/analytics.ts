import { inject, pageview } from '@vercel/analytics';

/**
 * Vercel Web Analytics (방문 통계)
 *
 * 이 사이트는 주소의 '#' 뒤로 페이지를 나누기 때문에(#/beans 등),
 * 기본 설정으로는 모든 방문이 '/' 한 페이지로만 집계됩니다.
 * 그래서 '#/beans' → '/beans' 처럼 바꿔서 보내고, 페이지를 옮길 때마다 직접 기록합니다.
 *
 * - 개발 서버(Codespaces)에서는 기록하지 않고, 배포된 사이트에서만 기록됩니다.
 * - 쿠키를 쓰지 않는 방식이라 별도 동의 창이 필요 없습니다.
 */

/** '#/beans/abc' → '/beans/abc' */
function hashPath(): string {
  const raw = window.location.hash.replace(/^#/, '').split('?')[0] || '/';
  return raw.startsWith('/') ? raw : `/${raw}`;
}

/** 상세 페이지는 하나로 묶어서 집계: '/beans/abc' → '/beans/[id]' */
function routeOf(path: string): string {
  return path.replace(/^\/(beans|roasteries|notes)\/[^/]+$/, '/$1/[id]');
}

export function setupAnalytics() {
  inject({
    // 주소의 # 부분은 자동 집계가 안 되므로 아래에서 직접 기록합니다.
    disableAutoTrack: true,
    beforeSend: (event) => {
      // 보내는 주소를 '#' 없는 형태로 바꿔서 대시보드에서 페이지별로 보이게 합니다.
      const url = new URL(event.url);
      if (url.hash.startsWith('#/')) {
        url.pathname = url.hash.slice(1).split('?')[0];
        url.hash = '';
      }
      return { ...event, url: url.toString() };
    },
  });

  const record = () => {
    const path = hashPath();
    pageview({ route: routeOf(path), path });
  };

  record();
  window.addEventListener('hashchange', record);
}
