import { inject, pageview } from '@vercel/analytics';
import { ROUTE_CHANGE_EVENT } from '../hooks/useRoute';

/**
 * Vercel Web Analytics (방문 통계)
 *
 * 페이지를 옮길 때마다 방문을 기록합니다.
 * 상세 페이지는 하나로 묶어서도 볼 수 있게 route를 함께 보냅니다: '/beans/abc' → '/beans/[id]'
 *
 * - 개발 서버(Codespaces)에서는 기록하지 않고, 배포된 사이트에서만 기록됩니다.
 * - 쿠키를 쓰지 않는 방식이라 별도 동의 창이 필요 없습니다.
 */

function routeOf(path: string): string {
  return path.replace(/^\/(beans|roasteries|notes)\/[^/]+$/, '/$1/[id]');
}

export function setupAnalytics() {
  // 자동 기록을 끄고 아래에서 직접 기록합니다 (상세 페이지 묶음 정보를 붙이기 위해).
  inject({ disableAutoTrack: true });

  const record = () => {
    const path = window.location.pathname;
    pageview({ route: routeOf(path), path });
  };

  record();
  window.addEventListener(ROUTE_CHANGE_EVENT, record);
}
