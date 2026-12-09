import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { APP_NAME } from '../constants';
import { BEANS_HREF, backToList } from '../hooks/useRoute';
import { getFlavorTheme } from '../lib/flavorTheme';
import { formatKRW, formatWeight, pricePer100g } from '../lib/format';
import type { BeanWithRoastery } from '../types';
import { FlavorTag } from './FlavorTag';
import { RoastScale } from './RoastScale';

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="border-b border-stone-300 pb-2 font-serif text-lg font-semibold">{children}</h2>;
}

function SpecRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6rem_1fr] gap-3 border-b border-stone-400/40 py-3 text-sm last:border-b-0">
      <dt className="text-stone-600">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** 원두 상세 페이지 (#/beans/<id>) */
export function BeanDetailPage({ bean }: { bean: BeanWithRoastery }) {
  const { roastery } = bean;
  const [imageFailed, setImageFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const theme = getFlavorTheme(bean.flavor_notes[0]);
  const per100 = pricePer100g(bean.price, bean.weight_g);
  const brewGuide = bean.brew_guide?.trim();
  const hasImage = Boolean(bean.image_url) && !imageFailed;
  const hasLogo = Boolean(roastery.logo_url) && !logoFailed;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${bean.name} - ${APP_NAME}`;
    return () => {
      document.title = previousTitle;
    };
  }, [bean.name]);

  return (
    <article>
      <a
        href={BEANS_HREF}
        onClick={backToList}
        className="inline-flex items-center gap-1.5 py-2 text-sm text-stone-700 hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        원두 목록으로
      </a>

      {/* 사진이 없으면 첫 플레이버 노트 색상의 헤더, 있으면 색상 라인만 */}
      <header
        className="mt-2 rounded-sm border-t-4 px-5 py-6 sm:px-8 sm:py-8"
        style={{ borderTopColor: theme.bar, backgroundColor: hasImage ? undefined : theme.soft }}
      >
        <p className="flex flex-wrap items-center gap-x-3 text-sm text-stone-700">
          <span className="font-semibold text-ink">{roastery.name}</span>
          <span>{roastery.region}</span>
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight sm:text-4xl">{bean.name}</h1>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        {/* 모바일에서는 가격과 구매 버튼이 먼저, 데스크톱에서는 오른쪽에 고정 */}
        <aside className="rounded bg-sand p-5 lg:sticky lg:top-6 lg:order-last">
          <p
            className={`inline-block rounded-sm border px-2 py-0.5 text-xs font-medium ${
              bean.is_available
                ? 'border-transparent bg-paper text-ink'
                : 'border-stone-400/60 bg-stone-300/60 text-stone-700'
            }`}
          >
            {bean.is_available ? '판매 중' : '품절'}
          </p>
          <p className="mt-3 text-3xl font-semibold tabular-nums">{formatKRW(bean.price)}</p>
          <dl className="mt-3 space-y-1 text-sm text-stone-700">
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
            className="mt-5 flex w-full items-center justify-center gap-2 rounded bg-accent px-4 py-3 text-sm font-semibold text-ink hover:bg-accent-light"
          >
            공식 로스터리에서 구매하기
            <ExternalLink size={16} aria-hidden="true" />
          </a>
          <p className="mt-2 text-center text-xs text-stone-600">로스터리 공식몰로 이동합니다.</p>
        </aside>

        <div className="space-y-10">
          {hasImage && (
            <img
              src={bean.image_url as string}
              alt={`${roastery.name} ${bean.name}`}
              onError={() => setImageFailed(true)}
              className="aspect-[4/3] w-full rounded object-cover"
            />
          )}

          {bean.flavor_notes.length > 0 && (
            <section>
              <SectionTitle>테이스팅 노트</SectionTitle>
              <ul className="mt-4 flex flex-wrap gap-2">
                {bean.flavor_notes.map((note, i) => (
                  <li key={`${note}-${i}`}>
                    <FlavorTag note={note} size="md" />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <SectionTitle>스펙</SectionTitle>
            <dl className="mt-4 rounded bg-sand px-5">
              <SpecRow label="산지/농장">{bean.origin}</SpecRow>
              {bean.variety && <SpecRow label="품종">{bean.variety}</SpecRow>}
              <SpecRow label="가공 방식">{bean.process}</SpecRow>
              <SpecRow label="배전도">
                <span className="inline-flex items-center gap-2">
                  {bean.roast_level}
                  <RoastScale level={bean.roast_level} />
                </span>
              </SpecRow>
            </dl>
          </section>

          {/* brew_guide 가 있을 때만 렌더링 */}
          {brewGuide && (
            <section>
              <SectionTitle>추천 추출 가이드</SectionTitle>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-stone-700">{brewGuide}</p>
            </section>
          )}

          <section>
            <SectionTitle>로스터리 소개</SectionTitle>
            <div className="mt-4 flex gap-4 rounded bg-sand p-5">
              {hasLogo && (
                <img
                  src={roastery.logo_url as string}
                  alt=""
                  onError={() => setLogoFailed(true)}
                  className="h-12 w-12 shrink-0 object-contain"
                />
              )}
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-3 text-sm">
                  <span className="font-semibold">{roastery.name}</span>
                  <span className="text-stone-600">{roastery.region}</span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">{roastery.description}</p>
                <a
                  href={roastery.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent-ink underline underline-offset-2 hover:text-ink"
                >
                  공식몰 방문
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
