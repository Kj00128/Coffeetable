import { beanHref, roasteryHref } from '../hooks/useRoute';
import { getFlavorTheme } from '../lib/flavorTheme';
import { formatKRW, formatWeight } from '../lib/format';
import type { BeanWithRoastery } from '../types';
import { CoverImage } from './CoverImage';
import { WishlistButton } from './WishlistButton';

/** 사진이 없을 때 정사각 썸네일 자리에 넣는 간단한 라벨 (산지 나라 + 노트 색 점) */
function MiniLabel({ bean }: { bean: BeanWithRoastery }) {
  const theme = getFlavorTheme(bean.flavor_notes[0]);
  const country = bean.origin.trim().split(/\s+/)[0];

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-2 p-2"
      style={{ backgroundColor: theme.soft, color: theme.ink }}
      aria-hidden="true"
    >
      <span className="display text-base leading-tight">{country}</span>
      <span className="flex gap-1">
        {bean.flavor_notes.slice(0, 4).map((note, i) => (
          <span
            key={`${note}-${i}`}
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: getFlavorTheme(note).bar }}
          />
        ))}
      </span>
    </div>
  );
}

/**
 * 모아 보기용 아주 작은 원두 카드 (마이페이지 찜 목록 등)
 * 정사각 썸네일 + 로스터리 + 원두명 + 가격 + 찜 버튼만 보여줍니다.
 */
export function MiniBeanCard({ bean }: { bean: BeanWithRoastery }) {
  const { roastery } = bean;
  const soldOut = !bean.is_available;

  return (
    <article className="group relative flex w-full flex-col border border-stone-300 bg-paper transition-colors hover:border-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
      <div className="relative aspect-square overflow-hidden border-b border-stone-300">
        <div className={`h-full w-full ${soldOut ? 'opacity-35 grayscale' : ''}`}>
          <CoverImage
            src={bean.image_url}
            alt={`${roastery.name} ${bean.name}`}
            className="h-full"
            muted={false}
            fallback={<MiniLabel bean={bean} />}
          />
        </div>
        {soldOut && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-ink py-1 text-center font-mono text-[9px] uppercase tracking-[0.25em] text-paper">
            품절
          </span>
        )}
      </div>

      <div className={`flex flex-1 flex-col gap-1 p-2.5 ${soldOut ? 'text-stone-500' : ''}`}>
        <a
          href={roasteryHref(roastery.id)}
          className="relative z-10 truncate font-mono text-[9px] uppercase tracking-[0.14em] text-stone-600 underline-offset-2 hover:text-ink hover:underline"
        >
          {roastery.name}
        </a>
        <h3 className="line-clamp-2 text-[13px] leading-snug">
          <a href={beanHref(bean.id)} className="outline-none after:absolute after:inset-0 group-hover:text-accent-ink">
            {bean.name}
          </a>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-1 pt-1">
          <p className={`truncate font-mono text-[11px] tabular-nums ${soldOut ? 'line-through' : ''}`}>
            {formatKRW(bean.price)}
            <span className="text-stone-500"> / {formatWeight(bean.weight_g)}</span>
          </p>
          <span className="-mr-1 shrink-0 scale-90">
            <WishlistButton beanId={bean.id} beanName={bean.name} />
          </span>
        </div>
      </div>
    </article>
  );
}
