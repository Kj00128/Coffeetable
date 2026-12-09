import { useState } from 'react';
import { MapPin } from 'lucide-react';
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
    <article className="relative flex w-full flex-col rounded border border-stone-300 bg-white p-5 transition-colors hover:border-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
      <div className="flex items-start gap-3">
        {hasLogo && (
          <img
            src={roastery.logo_url as string}
            alt=""
            loading="lazy"
            onError={() => setLogoFailed(true)}
            className="h-11 w-11 shrink-0 object-contain"
          />
        )}
        <div className="min-w-0">
          <h3 className="font-serif text-xl font-semibold leading-snug">
            <a href={roasteryHref(roastery.id)} className="outline-none after:absolute after:inset-0">
              {roastery.name}
            </a>
          </h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-stone-600">
            <MapPin size={13} className="shrink-0" aria-hidden="true" />
            {roastery.region}
          </p>
        </div>
      </div>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-700">{roastery.description}</p>

      <p className="mt-4 border-t border-stone-200 pt-3 text-sm text-stone-600">
        원두 <span className="font-semibold tabular-nums text-ink">{beanCount}</span>종
      </p>
    </article>
  );
}
