import { getFlavorTheme } from '../lib/flavorTheme';
import type { Bean } from '../types';

/**
 * 상품 사진이 없을 때 사진 자리에 그리는 '원두 라벨'.
 * 첫 플레이버 노트의 색을 바탕으로 산지, 가공·배전도, 노트를 원두 봉투 라벨처럼 배치합니다.
 */
export function BeanLabelArt({ bean, compact = false }: { bean: Bean; compact?: boolean }) {
  const theme = getFlavorTheme(bean.flavor_notes[0]);
  const [country, ...rest] = bean.origin.trim().split(/\s+/);
  const region = rest.join(' ');

  return (
    <div
      className={`flex h-full w-full flex-col justify-between ${compact ? 'p-3' : 'p-5'}`}
      style={{ backgroundColor: theme.soft, color: theme.ink }}
      aria-hidden="true"
    >
      <p
        className={`flex items-center justify-between gap-3 font-mono uppercase ${
          compact ? 'text-[0.5625rem] tracking-[0.14em]' : 'text-[0.625rem] tracking-[0.2em]'
        }`}
      >
        <span>{bean.process}</span>
        <span>{bean.roast_level}</span>
      </p>

      <div>
        <p className={`display leading-tight ${compact ? 'text-lg' : 'text-[1.75rem]'}`}>{country}</p>
        {region && !compact && <p className="mt-1 text-sm opacity-80">{region}</p>}
      </div>

      {/* 색 점은 카드에서 사진 위에 따로 얹습니다 (FlavorDots). 오른쪽 아래는 그 자리로 비워 둡니다 */}
      <div className="flex min-h-[1.75rem] items-end pr-16">
        {!compact && <p className="min-w-0 truncate text-[0.8125rem] italic opacity-90">{bean.flavor_notes.join(' / ')}</p>}
      </div>
    </div>
  );
}
