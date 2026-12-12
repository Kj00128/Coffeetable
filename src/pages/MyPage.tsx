import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { MiniBeanCard } from '../components/MiniBeanCard';
import { AccountSection, LoginButtons } from '../components/account/AccountShared';
import { DemoNotice, SecondaryButton } from '../components/FormControls';
import { PageHeading } from '../components/PageHeading';
import { useAuth } from '../hooks/useAuth';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { useWishlist } from '../hooks/useWishlist';
import { ACCOUNT_HREF, BEANS_HREF, HOME_HREF, RECOMMEND_HREF, beanHref, navigate } from '../hooks/useRoute';
import { formatDate, formatKRW } from '../lib/format';
import { hasTaste } from '../lib/taste';
import type { BeanWithRoastery, Profile } from '../types';

interface Props {
  beans: BeanWithRoastery[];
  loading: boolean;
}

const SECTIONS = [
  { id: 'my-wishlist', label: '찜한 원두' },
  { id: 'my-taste', label: '커피 취향' },
  { id: 'my-recent', label: '최근 본 원두' },
  { id: 'my-orders', label: '주문 내역' },
  { id: 'my-info', label: '회원정보' },
];

/** 다른 페이지로 가는 화살표 링크 버튼 */
function GoLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-2 border border-ink px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] hover:bg-ink hover:text-paper"
    >
      {children}
      <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
    </a>
  );
}

function pickBeans(ids: string[], beans: BeanWithRoastery[]) {
  const byId = new Map(beans.map((b) => [b.id, b]));
  return ids.map((id) => byId.get(id)).filter((b): b is BeanWithRoastery => Boolean(b));
}

function WishlistGrid({ beans, loading }: Props) {
  const { ids, synced } = useWishlist();
  const saved = pickBeans(ids, beans);

  if (loading) return <div className="h-48 bg-sand/50" aria-busy="true" aria-label="불러오는 중" />;

  return (
    <>
      {saved.length === 0 ? (
        <div className="border border-dashed border-stone-300 px-6 py-12 text-center">
          <p className="text-lg">아직 찜한 원두가 없어요.</p>
          <p className="mt-2 font-sans text-sm text-stone-600">원두 카드의 하트를 누르면 여기에 모여요.</p>
          <a
            href={BEANS_HREF}
            className="mt-6 inline-block border border-ink px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] hover:bg-ink hover:text-paper"
          >
            원두 둘러보기
          </a>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {saved.map((bean) => (
            <li key={bean.id} className="flex">
              <MiniBeanCard bean={bean} />
            </li>
          ))}
        </ul>
      )}
      {!synced && saved.length > 0 && (
        <p className="mt-4 font-sans text-xs text-stone-500">지금 찜한 원두는 이 브라우저에만 저장돼 있어요.</p>
      )}
    </>
  );
}

/** 취향 요약 + 추천 원두 페이지로 가는 버튼 */
function TasteSummary({ profile }: { profile: Profile | null }) {
  if (!profile) return <div className="h-24 bg-sand/50" aria-busy="true" />;

  if (!hasTaste(profile) && profile.brew_methods.length === 0) {
    return (
      <>
        <p className="max-w-2xl text-[16px] leading-[1.9] text-stone-700">
          좋아하는 배전도, 가공 방식, 향을 골라 두면 취향에 맞는 원두를 추천해 드려요.
        </p>
        <div className="mt-6">
          <GoLink href={RECOMMEND_HREF}>취향 고르고 추천받기</GoLink>
        </div>
      </>
    );
  }

  const rows = [
    { label: '배전도', values: profile.preferred_roast_levels },
    { label: '가공 방식', values: profile.preferred_processes },
    { label: '좋아하는 향', values: profile.preferred_flavors },
    { label: '추출 도구', values: profile.brew_methods },
  ].filter((r) => r.values.length > 0);

  return (
    <>
      <dl className="max-w-2xl">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b border-stone-200 py-3 last:border-b-0">
            <dt className="font-sans text-sm text-stone-500">{r.label}</dt>
            <dd className="text-[16px]">{r.values.join(', ')}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6">
        <GoLink href={RECOMMEND_HREF}>추천 원두 보러가기</GoLink>
      </div>
    </>
  );
}

function RecentList({ beans, loading }: Props) {
  const { ids, clear } = useRecentlyViewed();
  const recent = pickBeans(ids, beans).slice(0, 8);

  if (loading) return <div className="h-32 bg-sand/50" aria-busy="true" aria-label="불러오는 중" />;
  if (recent.length === 0) return <p className="font-sans text-sm text-stone-600">아직 본 원두가 없어요.</p>;

  return (
    <>
      <ul className="border-t border-stone-200">
        {recent.map((bean) => (
          <li key={bean.id} className="border-b border-stone-200">
            <a href={beanHref(bean.id)} className="group flex items-baseline justify-between gap-4 py-3.5">
              <span className="min-w-0">
                <span className="eyebrow mr-3 text-[10px]">{bean.roastery.name}</span>
                <span className="text-[17px] group-hover:text-accent-ink">{bean.name}</span>
              </span>
              <span className="shrink-0 font-mono text-xs tabular-nums text-stone-500">{formatKRW(bean.price)}</span>
            </a>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={clear}
        className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-500 hover:text-ink"
      >
        기록 지우기
      </button>
    </>
  );
}

/** 회원정보 보기 (수정은 계정 관리 페이지에서) */
function InfoSummary() {
  const { user, profile } = useAuth();
  if (!user) return null;

  const rows = [
    { label: '이메일', value: user.email },
    { label: '닉네임', value: profile?.nickname || '-' },
    { label: '소식 받기', value: profile?.marketing_opt_in ? '받음' : '받지 않음' },
    { label: '가입일', value: formatDate(user.created_at) },
  ];

  return (
    <>
      <dl className="max-w-md">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b border-stone-200 py-3 last:border-b-0">
            <dt className="font-sans text-sm text-stone-500">{r.label}</dt>
            <dd className="break-all text-[16px]">{r.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6">
        <GoLink href={ACCOUNT_HREF}>회원정보 수정</GoLink>
      </div>
    </>
  );
}

/** 로그인 전 마이페이지 */
function SignedOutView(props: Props) {
  return (
    <>
      <PageHeading
        eyebrow="My page"
        title="마이페이지"
        description="로그인하면 찜한 원두를 어느 기기에서나 볼 수 있고, 커피 취향을 저장해 맞춤 원두를 추천받을 수 있어요."
      />
      <div className="pb-12">
        <LoginButtons />
      </div>
      <AccountSection id="my-wishlist" label="찜한 원두">
        <WishlistGrid {...props} />
      </AccountSection>
      <AccountSection id="my-recent" label="최근 본 원두">
        <RecentList {...props} />
      </AccountSection>
    </>
  );
}

/** 마이페이지 (#/my) */
export function MyPage(props: Props) {
  const { status, user, profile, isDemo, signOut } = useAuth();

  if (status === 'loading') {
    return <div className="mt-14 h-96 bg-sand/50" aria-busy="true" aria-label="불러오는 중" />;
  }
  if (status === 'signedOut' || !user) return <SignedOutView {...props} />;

  const name = profile?.nickname || user.email.split('@')[0];
  const onSignOut = async () => {
    await signOut();
    navigate(HOME_HREF);
  };
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <>
      <PageHeading
        eyebrow="My page"
        title={`${name}님`}
        description={<span className="font-sans text-base text-stone-600">{user.email}</span>}
        aside={<SecondaryButton onClick={onSignOut}>로그아웃</SecondaryButton>}
      />

      {isDemo && (
        <div className="mb-8 max-w-2xl">
          <DemoNotice />
        </div>
      )}

      {/* 섹션 바로가기 (주소의 # 를 쓰지 않고 스크롤만) */}
      <nav aria-label="마이페이지 메뉴" className="mb-4 flex flex-wrap gap-x-5 gap-y-2">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => scrollTo(s.id)}
            className="border-b border-transparent pb-1 font-mono text-xs uppercase tracking-[0.16em] text-stone-600 hover:border-ink hover:text-ink"
          >
            {s.label}
          </button>
        ))}
      </nav>

      <AccountSection id="my-wishlist" label="찜한 원두">
        <WishlistGrid {...props} />
      </AccountSection>

      <AccountSection id="my-taste" label="커피 취향">
        <TasteSummary profile={profile} />
      </AccountSection>

      <AccountSection id="my-recent" label="최근 본 원두">
        <RecentList {...props} />
      </AccountSection>

      <AccountSection id="my-orders" label="주문 내역">
        <p className="max-w-2xl text-[16px] leading-[1.9] text-stone-700">
          아직 주문 내역이 없어요. 사이트에서 바로 주문하는 기능은 준비 중이고, 지금은 각 로스터리 공식몰에서 구매할 수
          있어요.
        </p>
      </AccountSection>

      <AccountSection id="my-info" label="회원정보">
        <InfoSummary />
      </AccountSection>
    </>
  );
}
