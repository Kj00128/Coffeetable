import { MapPin } from 'lucide-react';
import { beanHref, roasteryHref } from '../hooks/useRoute';
import { formatKRW, formatWeight, pricePer100g } from '../lib/format';
import type { BeanWithRoastery } from '../types';
import { Badge } from './Badge';
import { BeanLabelArt } from './BeanLabelArt';
import { CoverImage } from './CoverImage';
import { FlavorDots } from './FlavorDots';
import { FlavorTag } from './FlavorTag';
import { RoastScale } from './RoastScale';
import { WishlistButton } from './WishlistButton';

interface Props {
  bean: BeanWithRoastery;
  /** 작게 보기: 한 줄에 더 많은 카드를 놓을 때 */
  compact?: boolean;
}

/**
 * 원두 카드
 * - 위: 4:3 사진 자리. image_url 이 있으면 상품 사진, 없거나 깨지면 원두 라벨 그림
 * - 아래: 로스터리, 원두명, 산지·가공·배전도, 플레이버 노트, 가격
 * - 품절: 사진을 흑백으로 흐리게 하고 '품절' 띠를 얹어 한눈에 구분
 * 카드 전체를 누르면 원두 상세로, 로스터리 이름을 누르면 로스터리 페이지로 갑니다.
 */
export function BeanCard({ bean, compact = false }: Props) {
  const { roastery } = bean;
  const per100 = pricePer100g(bean.price, bean.weight_g);
  const soldOut = !bean.is_available;
  const badgeSize = compact ? 'sm' : 'md';

  return (
    <article className="group relative flex w-full flex-col border border-stone-300 bg-paper transition-colors hover:border-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
      <div className="relative aspect-[4/3] overflow-hidden border-b border-stone-300">
        <div className={`relative h-full w-full ${soldOut ? 'opacity-35 grayscale' : ''}`}>
          <CoverImage
            src={bean.image_url}
            alt={`${roastery.name} ${bean.name}`}
            className="h-full"
            muted={false}
            fallback={<BeanLabelArt bean={bean} compact={compact} />}
          />
          <FlavorDots notes={bean.flavor_notes} size={compact ? 'md' : 'lg'} onPhoto={Boolean(bean.image_url)} />
        </div>
        {soldOut && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-ink py-2 text-center font-mono text-[0.6875rem] uppercase tracking-[0.3em] text-paper">
            품절 · Sold out
          </span>
        )}
      </div>

      <div className={`flex flex-1 flex-col ${compact ? 'gap-2.5 p-3.5' : 'gap-4 p-5'} ${soldOut ? 'text-stone-500' : ''}`}>
        <p className={`eyebrow flex items-center justify-between gap-3 ${compact ? 'text-[0.625rem] tracking-[0.16em]' : ''}`}>
          {/* 카드 전체 링크 위로 올려서 따로 눌리게 합니다 */}
          <a
            href={roasteryHref(roastery.id)}
            className="relative z-10 truncate underline-offset-4 hover:text-ink hover:underline"
          >
            {roastery.name}
          </a>
          {!compact && <span className="shrink-0 text-stone-500">{roastery.region}</span>}
        </p>

        {/* 제목 링크가 카드 전체를 덮어 클릭/키보드 접근이 가능하고, 새 탭으로도 열 수 있습니다. */}
        <h3 className={compact ? 'text-[0.9375rem] leading-snug' : 'text-xl leading-snug'}>
          <a href={beanHref(bean.id)} className="outline-none after:absolute after:inset-0 group-hover:text-accent-ink">
            {bean.name}
          </a>
        </h3>

        <ul className="flex flex-wrap items-center gap-1.5">
          <li className="flex max-w-full">
            <Badge size={badgeSize}>
              <MapPin size={compact ? 10 : 11} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{bean.origin}</span>
            </Badge>
          </li>
          <li className="flex">
            <Badge tone="muted" size={badgeSize}>
              {bean.process}
            </Badge>
          </li>
          <li className="flex">
            <Badge size={badgeSize}>
              <RoastScale level={bean.roast_level} />
              {bean.roast_level}
            </Badge>
          </li>
        </ul>

        {bean.flavor_notes.length > 0 && (
          <ul className="flex flex-wrap items-center gap-1.5">
            {bean.flavor_notes.map((note, i) => (
              <li key={`${note}-${i}`} className="flex">
                <FlavorTag note={note} size={compact ? 'xs' : 'sm'} />
              </li>
            ))}
          </ul>
        )}

        <div
          className={`mt-auto flex items-end justify-between gap-2 border-t border-stone-200 font-mono ${
            compact ? 'pt-2.5' : 'pt-4'
          }`}
        >
          <div className="min-w-0">
            <p className={`font-medium tabular-nums ${compact ? 'text-[0.8125rem]' : 'text-[0.9375rem]'} ${soldOut ? 'line-through' : ''}`}>
              {formatKRW(bean.price)}
              <span className="font-normal text-stone-500"> / {formatWeight(bean.weight_g)}</span>
            </p>
            {per100 !== null && (
              <p className={`mt-0.5 text-stone-500 tabular-nums ${compact ? 'text-[0.6875rem]' : 'text-xs'}`}>
                100g당 {formatKRW(per100)}
              </p>
            )}
          </div>
          <WishlistButton beanId={bean.id} beanName={bean.name} />
        </div>
      </div>
    </article>
  );
}
