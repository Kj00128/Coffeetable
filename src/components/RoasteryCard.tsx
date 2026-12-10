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
    <article className="group relative flex w-full flex-col border border-stone-300 bg-paper p-6 transition-colors hover:border-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
      <p className="eyebrow">{roastery.region}</p>

      <div className="mt-3 flex items-center gap-3">
        {hasLogo && (
          <img
            src={roastery.logo_url as string}
            alt=""
            loading="lazy"
            onError={() => setLogoFailed(true)}
            className="h-10 w-10 shrink-0 object-contain"
          />
        )}
        <h3 className="text-[22px] leading-snug">
          <a href={roasteryHref(roastery.id)} className="outline-none after:absolute after:inset-0 group-hover:text-accent-ink">
            {roastery.name}
          </a>
        </h3>
      </div>

      <p className="mt-4 flex-1 text-[15px] leading-[1.85] text-stone-700">{roastery.description}</p>

      <p className="mt-6 border-t border-stone-200 pt-4 font-mono text-xs uppercase tracking-[0.16em] text-stone-600">
        원두 <span className="tabular-nums text-ink">{beanCount}</span>종
      </p>
    </article>
  );
}
