import { useEffect, useState, type MouseEvent } from 'react';

/**
 * 의존성 없는 간단한 해시 라우터
 *   #/                         메인(홈)
 *   #/beans                    원두 목록
 *   #/beans/<id>               원두 상세
 *   #/roasteries               로스터리 목록 보기
 *   #/roasteries?view=map      로스터리 지도 보기
 *   #/roasteries/<id>          로스터리 상세
 *   #/notes                    칼럼 목록
 *   #/notes/<id>               칼럼 본문
 *   #/recipes                  레시피 공유
 *   #/my                       마이페이지 (찜, 취향 요약, 최근 본 원두, 회원정보 요약)
 *   #/my/recommend             추천 원두 (취향 고르기 + 맞춤 추천)
 *   #/my/account               계정 관리 (회원정보 수정, 비밀번호 변경)
 *   #/cart                     장바구니 (준비 중)
 *   #/login, #/signup          로그인, 회원가입
 *   #/forgot                   비밀번호 재설정 메일 요청
 *   #/reset-password           새 비밀번호 설정 (메일 링크로 들어옴)
 *   #/terms, #/privacy         이용약관, 개인정보처리방침
 * 해시 주소는 서버 설정 없이도 정적 호스팅(Vercel 등)에서 새로고침과 링크 공유가 됩니다.
 * 새 페이지를 만들 때는 Route 타입, parseRoute, 아래 HREF 상수에 한 줄씩 추가하면 됩니다.
 */
export type Route =
  | { name: 'home' }
  | { name: 'beans' }
  | { name: 'bean'; id: string }
  | { name: 'roasteries'; view: 'list' | 'map' }
  | { name: 'roastery'; id: string }
  | { name: 'notes' }
  | { name: 'note'; id: string }
  | { name: 'recipes' }
  | { name: 'my' }
  | { name: 'recommend' }
  | { name: 'account' }
  | { name: 'cart' }
  | { name: 'login' }
  | { name: 'signup' }
  | { name: 'forgot' }
  | { name: 'reset' }
  | { name: 'terms' }
  | { name: 'privacy' };

export const HOME_HREF = '#/';
export const BEANS_HREF = '#/beans';
export const ROASTERIES_HREF = '#/roasteries';
export const ROASTERIES_MAP_HREF = '#/roasteries?view=map';
export const NOTES_HREF = '#/notes';
export const RECIPES_HREF = '#/recipes';
export const MY_HREF = '#/my';
export const RECOMMEND_HREF = '#/my/recommend';
export const ACCOUNT_HREF = '#/my/account';
export const CART_HREF = '#/cart';
export const LOGIN_HREF = '#/login';
export const SIGNUP_HREF = '#/signup';
export const FORGOT_HREF = '#/forgot';
export const RESET_HREF = '#/reset-password';
export const TERMS_HREF = '#/terms';
export const PRIVACY_HREF = '#/privacy';
export const beanHref = (id: string) => `#/beans/${encodeURIComponent(id)}`;
export const roasteryHref = (id: string) => `#/roasteries/${encodeURIComponent(id)}`;
export const noteHref = (id: string) => `#/notes/${encodeURIComponent(id)}`;

function decodeId(raw: string): string | null {
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

/** 상세 주소 패턴: 경로 앞부분 → 라우트 이름 */
const DETAIL_ROUTES = [
  { prefix: 'beans', name: 'bean' },
  { prefix: 'roasteries', name: 'roastery' },
  { prefix: 'notes', name: 'note' },
] as const;

function parseRoute(hash: string): Route {
  const [rawPath, rawQuery = ''] = hash.replace(/^#/, '').split('?');
  const path = rawPath.replace(/\/+$/, '');
  const query = new URLSearchParams(rawQuery.split('#')[0]);

  for (const { prefix, name } of DETAIL_ROUTES) {
    const match = new RegExp(`^/${prefix}/([^/]+)$`).exec(path);
    if (match) {
      const id = decodeId(match[1]);
      return id ? { name, id } : { name: 'home' };
    }
  }

  switch (path) {
    case '/beans':
      return { name: 'beans' };
    case '/roasteries':
      return { name: 'roasteries', view: query.get('view') === 'map' ? 'map' : 'list' };
    case '/notes':
      return { name: 'notes' };
    case '/recipes':
      return { name: 'recipes' };
    case '/my':
      return { name: 'my' };
    case '/my/recommend':
      return { name: 'recommend' };
    case '/my/account':
      return { name: 'account' };
    case '/cart':
      return { name: 'cart' };
    case '/login':
      return { name: 'login' };
    case '/signup':
      return { name: 'signup' };
    case '/forgot':
      return { name: 'forgot' };
    case '/reset-password':
      return { name: 'reset' };
    case '/terms':
      return { name: 'terms' };
    case '/privacy':
      return { name: 'privacy' };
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
export const backToNotes = goBackIfFrom('notes');

/** 목록/지도 전환처럼 뒤로 가기 기록을 쌓지 않고 주소만 바꿀 때 사용합니다. */
export function replaceHash(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  window.location.replace(event.currentTarget.getAttribute('href') ?? HOME_HREF);
}

/** 다른 페이지로 이동 (예: 로그인 후 마이페이지로) */
export function navigate(href: string) {
  window.location.hash = href.replace(/^#/, '');
}

/** 상세 페이지일 때 어느 메뉴에 속하는지 (사이드바 활성 표시용) */
export function sectionOf(route: Route): Route['name'] {
  switch (route.name) {
    case 'bean':
      return 'beans';
    case 'roastery':
      return 'roasteries';
    case 'note':
      return 'notes';
    default:
      return route.name;
  }
}
