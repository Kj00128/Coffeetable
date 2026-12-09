import { BEANS_HREF } from '../hooks/useRoute';

interface Props {
  title: string;
  description: string;
}

/** 아직 만들지 않은 섹션의 자리표시 페이지. 실제 페이지가 생기면 이 컴포넌트 대신 교체하세요. */
export function ComingSoonPage({ title, description }: Props) {
  return (
    <section className="py-16 sm:py-24">
      <span className="inline-block rounded-sm bg-sand px-2 py-0.5 text-xs font-medium text-stone-700">준비 중</span>
      <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-stone-600">{description}</p>
      <a
        href={BEANS_HREF}
        className="mt-8 inline-block rounded bg-ink px-5 py-3 text-sm font-semibold text-paper hover:bg-ink/85"
      >
        원두 둘러보기
      </a>
    </section>
  );
}
