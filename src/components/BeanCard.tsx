import { useState } from 'react';
import { MapPin } from 'lucide-react';
import type { BeanWithRoastery } from '../types';
import { getFlavorTheme } from '../lib/flavorTheme';
import { formatKRW, formatWeight, pricePer100g } from '../lib/format';
import { Badge } from './Badge';
import { FlavorTag } from './FlavorTag';
import { RoastScale } from './RoastScale';

interface Props {
  bean: BeanWithRoastery;
  onSelect: (bean: BeanWithRoastery) => void;
}

/**
 * 하이브리드 카드
 * - image_url 이 없거나 이미지 로딩에 실패하면: 첫 플레이버 노트 색상의 헤더 바 + 스펙 중심 카드
 * - image_url 이 있으면: 상단에 4:3 상품 사진 + 동일한 스펙 영역
 * 빈 이미지 박스나 깨진 이미지는 어떤 경우에도 노출하지 않습니다.
 */
export function BeanCard({ bean, onSelect }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const { roastery } = bean;

  const theme = getFlavorTheme(bean.flavor_notes[0]);
  const hasImage = Boolean(bean.image_url) && !imageFailed;
  const per100 = pricePer100g(bean.price, bean.weight_g);

  return (
    <article
      className={`relative flex w-full flex-col overflow-hidden rounded border border-stone-300 bg-white transition-colors hover:border-stone-500 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink/40 ${
        bean.is_available ? '' : 'opacity-70'
      }`}
    >
      {hasImage ? (
        <img
          src={bean.image_url as string}
          alt={`${roastery.name} ${bean.name}`}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="aspect-[4/3] w-full object-cover"
        />
      ) : (
        <div
          className="flex items-center justify-between gap-3 border-t-4 px-4 py-2.5 text-xs"
          style={{ borderTopColor: theme.bar, backgroundColor: theme.soft, color: theme.ink }}
        >
          <span className="truncate font-semibold">{roastery.name}</span>
          <span className="shrink-0 opacity-80">{roastery.region}</span>
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        {hasImage && (
          <div className="flex items-center justify-between gap-3 text-xs text-stone-500">
            <span className="truncate font-semibold text-stone-700">{roastery.name}</span>
            <span className="shrink-0">{roastery.region}</span>
          </div>
        )}

        {/* 제목 버튼이 카드 전체를 덮어 클릭/키보드 접근이 가능합니다. */}
        <h3 className="font-serif text-[17px] font-semibold leading-snug">
          <button
            type="button"
            onClick={() => onSelect(bean)}
            className="text-left outline-none after:absolute after:inset-0"
          >
            {bean.name}
          </button>
        </h3>

        <ul className="flex flex-wrap gap-1.5">
          <li className="max-w-full">
            <Badge>
              <MapPin size={11} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{bean.origin}</span>
            </Badge>
          </li>
          <li>
            <Badge tone="muted">{bean.process}</Badge>
          </li>
          <li>
            <Badge>
              <RoastScale level={bean.roast_level} />
              {bean.roast_level}
            </Badge>
          </li>
        </ul>

        {bean.flavor_notes.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {bean.flavor_notes.map((note, i) => (
              <li key={`${note}-${i}`}>
                <FlavorTag note={note} />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-stone-200 pt-3">
          <div>
            <p className="text-[15px] font-semibold tabular-nums">
              {formatKRW(bean.price)}
              <span className="font-normal text-stone-500"> / {formatWeight(bean.weight_g)}</span>
            </p>
            {per100 !== null && (
              <p className="text-xs text-stone-500 tabular-nums">100g당 {formatKRW(per100)}</p>
            )}
          </div>
          {!bean.is_available && (
            <span className="rounded-sm border border-stone-300 px-2 py-0.5 text-xs font-medium text-stone-600">
              품절
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
