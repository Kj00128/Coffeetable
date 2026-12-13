import { useEffect, useState, type MouseEvent } from 'react';

/**
 * 의존성 없는 간단한 라우터 (주소 예: roundpour.com/beans)
 *   /                          메인(홈)
 *   /beans                    원두 목록
 *   /beans/<slug>             원두 상세 (예: /beans/monochrome-kenya-kiambu-aa)
 *   /roasteries               로스터리 목록 보기
 *   /roasteries?view=map      로스터리 지도 보기
 *   /roasteries/<slug>        로스터리 상세
 *   /notes                    칼럼 목록
 *   /notes/<slug>             칼럼 본문
 *   /recipes                  레시피 공유
 *   /my                       마이페이지 (찜, 취향 요약, 최근 본 원두, 회원정보 요약)
 *   /my/recommend             추천 원두 (취향 고르기 + 맞춤 추천)
 *   /my/account               계정 관리 (회원정보 수정, 비밀번호 변경)
 *   /cart                     장바구니 (준비 중)
 *   /login, /signup          로그인, 회원가입
 *   /forgot                   비밀번호 재설정 메일 요청
 *   /reset-password           새 비밀번호 설정 (메일 링크로 들어옴)
 *   /terms, /privacy         이용약관, 개인정보처리방침
 *
 * 사이트 파일은 index.html 하나뿐이라, 어떤 주소로 바로 들어와도 index.html을 주도록
 * vercel.json 에 설정해 두었습니다 (개발 서버는 기본으로 그렇게 동작합니다).
 * 예전 주소(/#/beans)로 들어오면 새 주소(/beans)로 자동으로 바꿉니다.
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

export const HOME_HREF = '/';
export const BEANS_HREF = '/beans';
export const ROASTERIES_HREF = '/roasteries';
export const ROASTERIES_MAP_HREF = '/roasteries?view=map';
export const NOTES_HREF = '/notes';
export const RECIPES_HREF = '/recipes';
export const MY_HREF = '/my';
export const RECOMMEND_HREF = '/my/recommend';
export const ACCOUNT_HREF = '/my/account';
export const CART_HREF = '/cart';
export const LOGIN_HREF = '/login';
export const SIGNUP_HREF = '/signup';
export const FORGOT_HREF = '/forgot';
export const RESET_HREF = '/reset-password';
export const TERMS_HREF = '/terms';
export const PRIVACY_HREF = '/privacy';
/** 상세 주소에는 주소용 이름(slug)을 쓰고, 아직 없으면 고유 번호(id)를 씁니다. */
type Addressable = { id: string; slug?: string | null };
const keyOf = (item: Addressable) => encodeURIComponent(item.slug || item.id);
export const beanHref = (bean: Addressable) => `/beans/${keyOf(bean)}`;
export const roasteryHref = (roastery: Addressable) => `/roasteries/${keyOf(roastery)}`;
export const noteHref = (note: Addressable) => `/notes/${keyOf(note)}`;

/** 주소의 값(slug 또는 예전 번호)으로 항목 찾기. 예전 번호 주소도 계속 열리게 합니다. */
export function findByKey<T extends Addressable>(items: T[], key: string): T | undefined {
  return items.find((item) => item.slug === key) ?? items.find((item) => item.id === key);
}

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

function parseRoute(location: string): Route {
  const [rawPath, rawQuery = ''] = location.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const query = new URLSearchParams(rawQuery);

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

/** 지금 주소창의 페이지 부분 (예: '/roasteries?view=map') */
function currentLocation(): string {
  return window.location.pathname + window.location.search;
}

/** 예전 주소(/#/beans)로 들어온 경우 새 주소(/beans)로 바꿉니다. 기존 링크가 계속 작동하도록. */
function upgradeLegacyHash() {
  const { hash, search } = window.location;
  if (!hash.startsWith('#/')) return;
  const [hashPath, hashQuery = ''] = hash.slice(1).split('?');
  // 로그인 메일에서 돌아온 '?auth=...' 같은 값은 그대로 살립니다.
  const params = new URLSearchParams(search);
  new URLSearchParams(hashQuery).forEach((value, key) => params.set(key, value));
  const query = params.toString();
  window.history.replaceState(null, '', hashPath + (query ? `?${query}` : ''));
}
upgradeLegacyHash();

/** 페이지가 바뀌었음을 알리는 신호. 라우터와 방문 통계(analytics.ts)가 듣습니다. */
export const ROUTE_CHANGE_EVENT = 'routechange';
function announce() {
  window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT));
}

/** 다른 페이지로 이동 (예: 로그인 후 마이페이지로) */
export function navigate(href: string) {
  if (href === currentLocation()) return;
  window.history.pushState(null, '', href);
  announce();
}

/** 목록/지도 전환처럼 뒤로 가기 기록을 쌓지 않고 주소만 바꿀 때 사용합니다. */
export function replaceRoute(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  window.history.replaceState(null, '', event.currentTarget.getAttribute('href') ?? HOME_HREF);
  announce();
}

/**
 * 사이트 안 링크(<a href="/beans">)를 누르면 페이지를 새로 불러오지 않고 화면만 바꿉니다.
 * 새 탭으로 열기(Ctrl/⌘ 클릭, target="_blank"), 바깥 사이트 링크는 브라우저 기본 동작 그대로 둡니다.
 */
function onLinkClick(event: globalThis.MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = (event.target as Element | null)?.closest?.('a');
  if (!anchor || anchor.hasAttribute('download')) return;
  if (anchor.target && anchor.target !== '_self') return;
  const href = anchor.getAttribute('href');
  if (!href || !href.startsWith('/') || href.startsWith('//')) return;
  event.preventDefault();
  navigate(href);
}

let currentName: Route['name'] = parseRoute(currentLocation()).name;
let previousName: Route['name'] | null = null;

/** App에서 한 번만 호출하세요. 다른 컴포넌트에는 route를 props로 내려줍니다. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(currentLocation()));

  useEffect(() => {
    // 목록 스크롤 위치는 App에서 직접 복원합니다.
    window.history.scrollRestoration = 'manual';

    const onChange = () => {
      const next = parseRoute(currentLocation());
      previousName = currentName;
      currentName = next.name;
      setRoute(next);
    };

    // popstate: 브라우저 뒤로/앞으로 가기
    window.addEventListener('popstate', announce);
    window.addEventListener(ROUTE_CHANGE_EVENT, onChange);
    document.addEventListener('click', onLinkClick);
    return () => {
      window.removeEventListener('popstate', announce);
      window.removeEventListener(ROUTE_CHANGE_EVENT, onChange);
      document.removeEventListener('click', onLinkClick);
    };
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
