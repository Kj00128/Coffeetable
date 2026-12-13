import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { APP_NAME } from '../constants';
import { recordRecentlyViewed } from '../hooks/useRecentlyViewed';
import { BEANS_HREF, backToList, roasteryHref } from '../hooks/useRoute';
import { getFlavorTheme } from '../lib/flavorTheme';
import { formatKRW, formatWeight, pricePer100g } from '../lib/format';
import type { BeanWithRoastery } from '../types';
import { CoverImage } from './CoverImage';
import { FlavorTag } from './FlavorTag';
import { RoastScale } from './RoastScale';
import { WishlistButton } from './WishlistButton';

/** 왼쪽 라벨 + 오른쪽 내용의 섹션 (에디토리얼 2단 구성) */
function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-stone-300 py-8 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-8">
      <h2 className="eyebrow pt-1 font-semibold text-ink">{label}</h2>
      <div>{children}</div>
    </section>
  );
}

function SpecRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b border-stone-200 py-3 last:border-b-0">
      <dt className="font-sans text-sm text-stone-500">{label}</dt>
      <dd className="text-[1rem]">{children}</dd>
    </div>
  );
}

/** 원두 상세 페이지 (#/beans/<id>) */
export function BeanDetailPage({ bean }: { bean: BeanWithRoastery }) {
  const { roastery } = bean;
  const [logoFailed, setLogoFailed] = useState(false);

  const theme = getFlavorTheme(bean.flavor_notes[0]);
  const per100 = pricePer100g(bean.price, bean.weight_g);
  const brewGuide = bean.brew_guide?.trim();
  const hasLogo = Boolean(roastery.logo_url) && !logoFailed;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${bean.name} - ${APP_NAME}`;
    return () => {
      document.title = previousTitle;
    };
  }, [bean.name]);

  // 마이페이지 '최근 본 원두'에 기록
  useEffect(() => recordRecentlyViewed(bean.id), [bean.id]);

  return (
    <article className="pb-16">
      <a
        href={BEANS_HREF}
        onClick={backToList}
        className="inline-flex items-center gap-2 py-2 font-mono text-xs uppercase tracking-[0.18em] text-stone-600 hover:text-ink"
      >
        <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
        원두 목록
      </a>

      <header className="pb-10 pt-8 sm:pt-12">
        <p className="eyebrow flex flex-wrap items-center gap-x-3">
          {/* 첫 플레이버 노트 색의 작은 점 */}
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: theme.bar }} aria-hidden="true" />
          <a href={roasteryHref(roastery.id)} className="hover:text-ink">
            {roastery.name}
          </a>
          <span aria-hidden="true">·</span>
          <span>{roastery.region}</span>
        </p>
        <h1 className="mt-5 max-w-3xl text-[2rem] font-normal leading-snug sm:text-[2.75rem]">{bean.name}</h1>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start lg:gap-14">
        {/* 모바일에서는 가격과 구매 버튼이 먼저, 넓은 화면에서는 오른쪽에 고정 */}
        <aside className="border border-stone-300 bg-sand/40 p-6 lg:sticky lg:top-8 lg:order-last">
          <p className="eyebrow">{bean.is_available ? '판매 중' : '품절'}</p>
          <p className="mt-3 font-mono text-[1.75rem] font-medium tabular-nums">{formatKRW(bean.price)}</p>
          <dl className="mt-4 space-y-1.5 border-t border-stone-300 pt-4 font-mono text-sm text-stone-700">
            <div className="flex justify-between gap-3">
              <dt>용량</dt>
              <dd className="tabular-nums">{formatWeight(bean.weight_g)}</dd>
            </div>
            {per100 !== null && (
              <div className="flex justify-between gap-3">
                <dt>100g당</dt>
                <dd className="tabular-nums">{formatKRW(per100)}</dd>
              </div>
            )}
          </dl>
          <a
            href={bean.product_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex w-full items-center justify-center gap-2 bg-accent px-4 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-ink hover:bg-accent-light"
          >
            공식 로스터리에서 구매
            <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
          </a>
          <div className="mt-3">
            <WishlistButton beanId={bean.id} beanName={bean.name} variant="full" />
          </div>
          <p className="mt-3 text-center font-sans text-xs text-stone-600">구매는 로스터리 공식몰에서 진행됩니다.</p>
        </aside>

        <div>
          {/* 사진은 작게. 없거나 깨지면 생략 */}
          <CoverImage
            src={bean.image_url}
            alt={`${roastery.name} ${bean.name}`}
            className="mb-10 aspect-[4/3] max-w-md"
            muted={false}
          />

          {bean.flavor_notes.length > 0 && (
            <Section label="테이스팅 노트">
              <ul className="flex flex-wrap gap-2">
                {bean.flavor_notes.map((note, i) => (
                  <li key={`${note}-${i}`}>
                    <FlavorTag note={note} size="md" />
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section label="스펙">
            <dl>
              <SpecRow label="산지/농장">{bean.origin}</SpecRow>
              {bean.variety && <SpecRow label="품종">{bean.variety}</SpecRow>}
              <SpecRow label="가공 방식">{bean.process}</SpecRow>
              <SpecRow label="배전도">
                <span className="inline-flex items-center gap-2.5">
                  {bean.roast_level}
                  <RoastScale level={bean.roast_level} />
                </span>
              </SpecRow>
            </dl>
          </Section>

          {/* brew_guide 가 있을 때만 렌더링 */}
          {brewGuide && (
            <Section label="추출 가이드">
              <p className="whitespace-pre-line text-[1.0625rem] leading-[1.95] text-stone-800">{brewGuide}</p>
            </Section>
          )}

          <Section label="로스터리">
            <div className="flex gap-4">
              {hasLogo && (
                <img
                  src={roastery.logo_url as string}
                  alt=""
                  onError={() => setLogoFailed(true)}
                  className="h-12 w-12 shrink-0 object-contain"
                />
              )}
              <div className="min-w-0">
                <p className="text-xl">{roastery.name}</p>
                <p className="mt-3 text-[1rem] leading-[1.9] text-stone-700">{roastery.description}</p>
                <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.18em]">
                  <a href={roasteryHref(roastery.id)} className="text-link inline-flex items-center gap-1.5">
                    로스터리 보기
                    <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                  <a
                    href={roastery.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link inline-flex items-center gap-1.5"
                  >
                    공식몰
                    <ExternalLink size={12} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </p>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </article>
  );
}
