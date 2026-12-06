import { ROAST_LEVELS } from '../lib/options';

/** 배전도를 4단계 점으로 표시 (약배전 ●○○○ → 강배전 ●●●●). 알 수 없는 값이면 표시하지 않습니다. */
export function RoastScale({ level }: { level: string }) {
  const index = ROAST_LEVELS.indexOf(level);
  if (index < 0) return null;

  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {ROAST_LEVELS.map((name, i) => (
        <span
          key={name}
          className={`h-1.5 w-1.5 rounded-full bg-current ${i <= index ? '' : 'opacity-25'}`}
        />
      ))}
    </span>
  );
}
