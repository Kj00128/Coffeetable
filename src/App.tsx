import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { consumeAuthReturn } from './lib/supabase';
import { BeanDetailPage } from './components/BeanDetailPage';
import { ErrorBox } from './components/ErrorBox';
import { Header } from './components/Header';
import { UtilityLinks } from './components/UtilityLinks';
import { useArticles } from './hooks/useArticles';
import { useBeanExplorer } from './hooks/useBeanExplorer';
import { useCatalog } from './hooks/useCatalog';
import { AuthProvider } from './hooks/useAuth';
import { WishlistProvider } from './hooks/useWishlist';
import {
  BEANS_HREF,
  MY_HREF,
  NOTES_HREF,
  PRIVACY_HREF,
  RESET_HREF,
  TERMS_HREF,
  ROASTERIES_HREF,
  beanHref,
  findByKey,
  navigate,
  noteHref,
  roasteryHref,
  useRoute,
} from './hooks/useRoute';
import { ForgotPasswordPage, LoginPage, ResetPasswordPage, SignupPage } from './pages/AuthPages';
import { LegalPage } from './pages/LegalPage';
import { BeansPage } from './pages/BeansPage';
import { CartPage } from './pages/CartPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { HomePage } from './pages/HomePage';
import { MyPage } from './pages/MyPage';
import { AccountPage } from './pages/AccountPage';
import { RecommendPage } from './pages/RecommendPage';
import { NoteDetailPage } from './pages/NoteDetailPage';
import { NotesPage } from './pages/NotesPage';
import { RoasteriesPage } from './pages/RoasteriesPage';
import { RoasteryDetailPage } from './pages/RoasteryDetailPage';

function NotFound({ message, href, label }: { message: string; href: string; label: string }) {
  return (
    <div className="border border-dashed border-stone-300 px-6 py-16 text-center">
      <p className="text-lg">{message}</p>
      <p className="mt-2 font-sans text-sm text-stone-600">삭제되었거나 주소가 잘못되었을 수 있어요.</p>
      <a
        href={href}
        className="mt-6 inline-block border border-ink px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] hover:bg-ink hover:text-paper"
      >
        {label}
      </a>
    </div>
  );
}

/** 상세 페이지 공통: 불러오는 중 / 오류 / 찾을 수 없음 처리 */
function DetailState({
  status,
  errorMessage,
  onRetry,
  found,
  notFound,
  children,
}: {
  status: 'loading' | 'error' | 'ready';
  errorMessage: string;
  onRetry: () => void;
  found: boolean;
  notFound: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="pt-6 sm:pt-8">
      {status === 'loading' && <div className="h-96 bg-sand/50" aria-busy="true" aria-label="불러오는 중" />}
      {status === 'error' && <ErrorBox message={errorMessage} onRetry={onRetry} />}
      {status === 'ready' && (found ? children : notFound)}
    </div>
  );
}

/**
 * 앱 셸: 상단 안내 띠, 왼쪽 메뉴(좁은 화면에서는 상단 바), 본문, 푸터.
 * 검색·필터·정렬 상태는 여기서 들고 있어서, 상세 페이지에 다녀와도 유지됩니다.
 */
export default function App() {
  const catalog = useCatalog();
  const notes = useArticles();
  const explorer = useBeanExplorer(catalog.beans);
  const route = useRoute();
  const listScroll = useRef({ beans: 0, roasteries: 0 });

  // 가입 인증 메일, 비밀번호 재설정 메일의 링크로 들어온 경우 알맞은 페이지로 보냅니다.
  useEffect(() => {
    const kind = consumeAuthReturn();
    if (kind === 'recovery') navigate(RESET_HREF);
    else if (kind === 'confirmed') navigate(MY_HREF);
  }, []);

  const detailId = 'id' in route ? route.id : null;
  const routeKey = detailId ? `${route.name}:${detailId}` : route.name;

  const detailBean = route.name === 'bean' ? findByKey(catalog.beans, route.id) : undefined;
  const detailRoastery = route.name === 'roastery' ? findByKey(catalog.roasteries, route.id) : undefined;
  const detailNote = route.name === 'note' ? findByKey(notes.articles, route.id) : undefined;

  // 예전 번호 주소(/beans/20000000-...)로 들어왔으면 주소창을 이름 주소(/beans/monochrome-...)로 바꿔 둡니다.
  const canonicalHref = detailBean
    ? beanHref(detailBean)
    : detailRoastery
      ? roasteryHref(detailRoastery)
      : detailNote
        ? noteHref(detailNote)
        : null;
  useEffect(() => {
    if (canonicalHref && window.location.pathname !== canonicalHref) {
      window.history.replaceState(window.history.state, '', canonicalHref + window.location.search);
    }
  }, [canonicalHref]);

  // 목록 화면(원두, 로스터리)에서는 스크롤 위치를 기억해 두었다가, 상세에서 돌아오면 복원합니다.
  useEffect(() => {
    if (route.name !== 'beans' && route.name !== 'roasteries') return;
    const key = route.name;
    const listPath = key === 'beans' ? BEANS_HREF : ROASTERIES_HREF;
    const onScroll = () => {
      // 상세 페이지로 넘어가는 순간 화면이 맨 위로 올라가며 생기는 스크롤은 기록하지 않습니다.
      // (주소가 이미 바뀐 뒤라면 목록 화면의 스크롤이 아닙니다.)
      if (window.location.pathname !== listPath) return;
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
    <AuthProvider>
    <WishlistProvider>
    <div className="min-h-screen lg:flex">
      <Header route={route} sampleNotice={catalog.source === 'mock'} />

      <div className="content-area min-w-0 flex-1">
        {/* 넓은 화면: 오른쪽 위 마이페이지·장바구니 (좁은 화면에서는 상단 바에 있음) */}
        <div className="sticky top-0 z-30 hidden h-16 items-center justify-end bg-paper/95 px-12 lg:flex">
          <UtilityLinks route={route} />
        </div>

        <main className="main-wrap mx-auto px-4 sm:px-8 lg:ml-0 lg:px-12">
          {route.name === 'home' && (
            <HomePage notes={notes} />
          )}

          {route.name === 'beans' && <BeansPage catalog={catalog} explorer={explorer} />}

          {route.name === 'bean' && (
            <DetailState
              status={catalog.status}
              errorMessage={catalog.errorMessage}
              onRetry={catalog.retry}
              found={Boolean(detailBean)}
              notFound={<NotFound message="원두를 찾을 수 없어요." href={BEANS_HREF} label="원두 목록으로" />}
            >
              {detailBean && <BeanDetailPage key={detailBean.id} bean={detailBean} />}
            </DetailState>
          )}

          {route.name === 'roasteries' && <RoasteriesPage catalog={catalog} view={route.view} />}

          {route.name === 'roastery' && (
            <DetailState
              status={catalog.status}
              errorMessage={catalog.errorMessage}
              onRetry={catalog.retry}
              found={Boolean(detailRoastery)}
              notFound={<NotFound message="로스터리를 찾을 수 없어요." href={ROASTERIES_HREF} label="로스터리 목록으로" />}
            >
              {detailRoastery && (
                <RoasteryDetailPage
                  key={detailRoastery.id}
                  roastery={detailRoastery}
                  beans={catalog.beans.filter((b) => b.roastery_id === detailRoastery.id)}
                />
              )}
            </DetailState>
          )}

          {route.name === 'notes' && <NotesPage notes={notes} />}

          {route.name === 'note' && (
            <DetailState
              status={notes.status}
              errorMessage={notes.errorMessage}
              onRetry={notes.retry}
              found={Boolean(detailNote)}
              notFound={<NotFound message="칼럼을 찾을 수 없어요." href={NOTES_HREF} label="칼럼 목록으로" />}
            >
              {detailNote && <NoteDetailPage key={detailNote.id} article={detailNote} others={notes.articles} />}
            </DetailState>
          )}

          {route.name === 'my' && <MyPage beans={catalog.beans} loading={catalog.status === 'loading'} />}

          {route.name === 'recommend' && (
            <RecommendPage beans={catalog.beans} loading={catalog.status === 'loading'} />
          )}

          {route.name === 'account' && <AccountPage />}

          {route.name === 'cart' && <CartPage />}

          {route.name === 'login' && <LoginPage />}
          {route.name === 'signup' && <SignupPage />}
          {route.name === 'forgot' && <ForgotPasswordPage />}
          {route.name === 'reset' && <ResetPasswordPage />}
          {(route.name === 'terms' || route.name === 'privacy') && <LegalPage kind={route.name} />}

          {route.name === 'recipes' && (
            <ComingSoonPage
              eyebrow="Recipes"
              title="레시피"
              description="원두별 추출 레시피를 공유하는 공간이에요. 마음에 드는 레시피를 찾아 따라 해 볼 수 있도록 준비하고 있어요."
            />
          )}
        </main>

        <footer className="main-wrap mx-auto px-4 pb-10 pt-6 sm:px-8 lg:ml-0 lg:px-12">
          <p className="border-t border-stone-300 pt-6 font-mono text-[0.6875rem] uppercase leading-relaxed tracking-[0.16em] text-stone-500">
            가격과 재고는 각 로스터리 공식몰 기준이며 수시로 달라질 수 있어요.
          </p>
          <p className="mt-3 flex gap-5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-stone-500">
            <a href={TERMS_HREF} className="hover:text-ink">
              이용약관
            </a>
            <a href={PRIVACY_HREF} className="hover:text-ink">
              개인정보처리방침
            </a>
          </p>
        </footer>
      </div>
    </div>
    </WishlistProvider>
    </AuthProvider>
  );
}
