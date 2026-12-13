import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { BeanCard } from '../components/BeanCard';
import { APP_NAME } from '../constants';
import { ROASTERIES_HREF, backToRoasteries } from '../hooks/useRoute';
import type { BeanWithRoastery, Roastery } from '../types';

interface Props {
  roastery: Roastery;
  beans: BeanWithRoastery[];
}

/** 로스터리 상세 페이지 (#/roasteries/<id>) */
export function RoasteryDetailPage({ roastery, beans }: Props) {
  const [logoFailed, setLogoFailed] = useState(false);
  const hasLogo = Boolean(roastery.logo_url) && !logoFailed;

  // 판매 중인 원두를 먼저 보여줍니다.
  const sortedBeans = [...beans].sort((a, b) => Number(b.is_available) - Number(a.is_available));

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${roastery.name} - ${APP_NAME}`;
    return () => {
      document.title = previousTitle;
    };
  }, [roastery.name]);

  return (
    <article className="pb-16">
      <a
        href={ROASTERIES_HREF}
        onClick={backToRoasteries}
        className="inline-flex items-center gap-2 py-2 font-mono text-xs uppercase tracking-[0.18em] text-stone-600 hover:text-ink"
      >
        <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
        로스터리 목록
      </a>

      <header className="max-w-3xl pb-12 pt-8 sm:pt-12">
        <p className="eyebrow">{roastery.region}</p>
        <div className="mt-5 flex items-center gap-4">
          {hasLogo && (
            <img
              src={roastery.logo_url as string}
              alt=""
              onError={() => setLogoFailed(true)}
              className="h-14 w-14 shrink-0 object-contain"
            />
          )}
          <h1 className="display text-[2rem] leading-tight sm:text-5xl">{roastery.name}</h1>
        </div>

        <p className="mt-8 text-[1.0625rem] leading-[1.95] text-stone-700 sm:text-lg">{roastery.description}</p>
        {roastery.address && <p className="mt-4 font-sans text-sm text-stone-600">{roastery.address}</p>}

        <a
          href={roastery.website_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 bg-accent px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-ink hover:bg-accent-light"
        >
          공식몰 방문
          <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
        </a>
      </header>

      <section aria-labelledby="roastery-beans">
        <h2 id="roastery-beans" className="eyebrow mb-6 border-b border-ink pb-3 font-semibold text-ink">
          원두 <span className="tabular-nums">{sortedBeans.length}</span>종
        </h2>

        {sortedBeans.length > 0 ? (
          <ul className="card-grid cg-md grid grid-cols-2 gap-3 md:grid-cols-3">
            {sortedBeans.map((bean) => (
              <li key={bean.id} className="flex">
                <BeanCard bean={bean} compact />
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-sans text-sm text-stone-600">아직 등록된 원두가 없어요.</p>
        )}
      </section>
    </article>
  );
}
