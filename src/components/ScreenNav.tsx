import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

/**
 * 홈의 '화면' 사이를 오가는 위/아래 꺾쇠 버튼.
 * - 마우스가 있는 기기: 오른쪽 가장자리에 마우스를 가까이 가져갈 때만 보입니다.
 * - 태블릿·휴대폰: 오른쪽 아래 구석에 작고 흐리게 항상 보입니다.
 * 버튼을 누를 때만 그 화면의 시작으로 정확히 이동하고, 일반 스크롤은 자유롭습니다.
 */
export function ScreenNav({ ids }: { ids: string[] }) {
  const [index, setIndex] = useState(0);

  const currentIndex = useCallback(() => {
    // 화면 위쪽 40% 지점을 지난 마지막 칸을 '지금 칸'으로 봅니다.
    const line = window.innerHeight * 0.4;
    let found = 0;
    ids.forEach((id, i) => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= line) found = i;
    });
    return found;
  }, [ids]);

  useEffect(() => {
    const onScroll = () => setIndex(currentIndex());
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [currentIndex]);

  const go = (step: number) => {
    const target = Math.min(ids.length - 1, Math.max(0, currentIndex() + step));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(ids[target])?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const canUp = index > 0;
  const canDown = index < ids.length - 1;
  const button = 'flex h-8 w-8 items-center justify-center text-stone-600 transition-colors hover:text-ink';

  // 갈 수 없는 방향의 버튼은 아예 그리지 않아서, 빈 칸이 남지 않게 합니다.
  return (
    <div className="screen-nav-zone">
      <nav aria-label="홈 화면 이동" className="screen-nav flex flex-col divide-y divide-stone-300 border border-stone-300 bg-paper/90">
        {canUp && (
          <button type="button" onClick={() => go(-1)} aria-label="이전 화면" className={button}>
            <ChevronUp size={18} strokeWidth={1.25} aria-hidden="true" />
          </button>
        )}
        {canDown && (
          <button type="button" onClick={() => go(1)} aria-label="다음 화면" className={button}>
            <ChevronDown size={18} strokeWidth={1.25} aria-hidden="true" />
          </button>
        )}
      </nav>
    </div>
  );
}
