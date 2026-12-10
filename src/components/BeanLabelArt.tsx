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
          compact ? 'text-[9px] tracking-[0.14em]' : 'text-[10px] tracking-[0.2em]'
        }`}
      >
        <span>{bean.process}</span>
        <span>{bean.roast_level}</span>
      </p>

      <div>
        <p className={`display leading-tight ${compact ? 'text-lg' : 'text-[1.75rem]'}`}>{country}</p>
        {region && !compact && <p className="mt-1 text-sm opacity-80">{region}</p>}
      </div>

      <div className="flex items-end justify-between gap-3">
        {!compact && <p className="min-w-0 truncate text-[13px] italic opacity-90">{bean.flavor_notes.join(' / ')}</p>}
        <span className={`flex shrink-0 gap-1 ${compact ? 'ml-auto' : ''}`}>
          {bean.flavor_notes.slice(0, 4).map((note, i) => (
            <span
              key={`${note}-${i}`}
              className={`rounded-full ${compact ? 'h-2 w-2' : 'h-2.5 w-2.5'}`}
              style={{ backgroundColor: getFlavorTheme(note).bar }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
