import { BEANS_HREF, NOTES_HREF } from '../hooks/useRoute';

interface Props {
  eyebrow: string;
  title: string;
  description: string;
}

/** 아직 만들지 않은 섹션의 자리표시 페이지. 실제 페이지가 생기면 이 컴포넌트 대신 교체하세요. */
export function ComingSoonPage({ eyebrow, title, description }: Props) {
  return (
    <section className="max-w-3xl pb-16 pt-10 sm:pt-14">
      <p className="eyebrow">
        {eyebrow} <span aria-hidden="true">·</span> 준비 중
      </p>
      <h1 className="display mt-4 text-[2rem] leading-tight sm:text-5xl">{title}</h1>
      <p className="mt-6 text-[1.0625rem] leading-[1.9] text-stone-700 sm:text-lg">{description}</p>
      <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-stone-300 pt-6 font-mono text-xs uppercase tracking-[0.18em]">
        <a href={BEANS_HREF} className="text-link">
          원두 둘러보기
        </a>
        <a href={NOTES_HREF} className="text-link">
          칼럼 읽기
        </a>
      </p>
    </section>
  );
}
