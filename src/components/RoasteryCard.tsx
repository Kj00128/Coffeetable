import { useState } from 'react';
import { roasteryHref } from '../hooks/useRoute';
import type { Roastery } from '../types';

interface Props {
  roastery: Roastery;
  beanCount: number;
}

/** 로스터리 목록 카드. logo_url 이 없거나 로딩에 실패하면 로고 자리를 비워 두지 않고 글자만 보여줍니다. */
export function RoasteryCard({ roastery, beanCount }: Props) {
  const [logoFailed, setLogoFailed] = useState(false);
  const hasLogo = Boolean(roastery.logo_url) && !logoFailed;

  return (
    <article className="group relative flex w-full flex-col border border-stone-300 bg-paper p-3.5 transition-colors hover:border-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
      <p className="eyebrow text-[0.625rem] tracking-[0.16em]">{roastery.region}</p>

      <div className="mt-2 flex items-center gap-2.5">
        {hasLogo && (
          <img
            src={roastery.logo_url as string}
            alt=""
            loading="lazy"
            onError={() => setLogoFailed(true)}
            className="h-8 w-8 shrink-0 object-contain"
          />
        )}
        <h3 className="text-[1rem] leading-snug">
          <a href={roasteryHref(roastery.id)} className="outline-none after:absolute after:inset-0 group-hover:text-accent-ink">
            {roastery.name}
          </a>
        </h3>
      </div>

      <p className="mt-2 line-clamp-3 flex-1 text-[0.8125rem] leading-[1.75] text-stone-700">{roastery.description}</p>

      <p className="mt-3 border-t border-stone-200 pt-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-stone-600">
        원두 <span className="tabular-nums text-ink">{beanCount}</span>종
      </p>
    </article>
  );
}
