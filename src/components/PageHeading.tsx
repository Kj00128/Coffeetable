import type { ReactNode } from 'react';

interface Props {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  /** 제목 오른쪽(모바일에서는 아래)에 둘 요소. 예: 목록/지도 전환 버튼 */
  aside?: ReactNode;
}

/** 페이지 상단 공통 머리말: 작은 라벨 + 자간 넓은 큰 제목 + 소개 문장 */
export function PageHeading({ eyebrow, title, description, aside }: Props) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-10 pt-10 sm:pt-14">
      <div className="max-w-3xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-4 text-[2rem] leading-tight sm:text-5xl">{title}</h1>
        {description && (
          <p className="mt-6 text-[1.0625rem] leading-[1.9] text-stone-700 sm:text-lg">{description}</p>
        )}
      </div>
      {aside}
    </header>
  );
}
