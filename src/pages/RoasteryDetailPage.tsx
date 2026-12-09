import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, MapPin } from 'lucide-react';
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
    <article>
      <a
        href={ROASTERIES_HREF}
        onClick={backToRoasteries}
        className="inline-flex items-center gap-1.5 py-2 text-sm text-stone-700 hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        로스터리 목록으로
      </a>

      <header className="mt-2 rounded-sm border-t-4 border-accent bg-sand px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex items-start gap-4">
          {hasLogo && (
            <img
              src={roastery.logo_url as string}
              alt=""
              onError={() => setLogoFailed(true)}
              className="h-14 w-14 shrink-0 object-contain"
            />
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm text-stone-700">
              <MapPin size={14} className="shrink-0" aria-hidden="true" />
              {roastery.region}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight sm:text-4xl">{roastery.name}</h1>
          </div>
        </div>

        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-stone-700">{roastery.description}</p>
        {roastery.address && <p className="mt-3 text-sm text-stone-600">{roastery.address}</p>}

        <a
          href={roastery.website_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded bg-accent px-5 py-3 text-sm font-semibold text-ink hover:bg-accent-light"
        >
          공식몰 방문하기
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      </header>

      <section className="mt-10">
        <h2 className="border-b border-stone-300 pb-3 font-serif text-xl font-semibold">
          원두 <span className="tabular-nums">{sortedBeans.length}</span>종
        </h2>

        {sortedBeans.length > 0 ? (
          <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sortedBeans.map((bean) => (
              <li key={bean.id} className="flex">
                <BeanCard bean={bean} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 text-sm text-stone-600">아직 등록된 원두가 없어요.</p>
        )}
      </section>
    </article>
  );
}
