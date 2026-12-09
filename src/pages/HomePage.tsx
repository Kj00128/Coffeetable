import { BookOpen, Coffee, Store } from 'lucide-react';
import { BeanCard } from '../components/BeanCard';
import { BEANS_HREF, RECIPES_HREF, ROASTERIES_HREF } from '../hooks/useRoute';
import type { BeanWithRoastery } from '../types';

interface Props {
  beans: BeanWithRoastery[];
  loading: boolean;
}

const SECTIONS = [
  {
    href: BEANS_HREF,
    title: '원두',
    description: '산지, 가공 방식, 배전도, 플레이버 노트로 여러 로스터리의 원두를 비교해 보세요.',
    Icon: Coffee,
    ready: true,
  },
  {
    href: ROASTERIES_HREF,
    title: '로스터리와 카페',
    description: '로스터리와 로스터리 카페를 소개해요. 어떤 곳에서 어떤 원두를 볶는지 알아볼 수 있어요.',
    Icon: Store,
    ready: false,
  },
  {
    href: RECIPES_HREF,
    title: '레시피',
    description: '원두별 추출 레시피를 공유하고, 마음에 드는 레시피를 따라 해 보세요.',
    Icon: BookOpen,
    ready: false,
  },
];

/** 로스터리마다 판매 중인 원두를 하나씩, 최대 3개 골라 미리보기로 보여줍니다. */
function pickFeatured(beans: BeanWithRoastery[]): BeanWithRoastery[] {
  const seen = new Set<string>();
  const picked: BeanWithRoastery[] = [];
  for (const bean of beans) {
    if (!bean.is_available || seen.has(bean.roastery_id)) continue;
    seen.add(bean.roastery_id);
    picked.push(bean);
    if (picked.length === 3) break;
  }
  return picked;
}

export function HomePage({ beans, loading }: Props) {
  const featured = pickFeatured(beans);
  const roasteryCount = new Set(beans.map((b) => b.roastery_id)).size;

  return (
    <>
      <section className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
        <div>
          <h1 className="font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            국내 스페셜티 커피,
            <br />
            원두부터 레시피까지
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600">
            여러 로스터리의 원두를 한곳에서 비교하고, 로스터리와 카페를 알아보고, 추출 레시피까지 나눌 수 있는 공간이에요.
            구매는 각 로스터리 공식몰에서 진행됩니다.
          </p>
          <a
            href={BEANS_HREF}
            className="mt-8 inline-block rounded bg-accent px-5 py-3 text-sm font-semibold text-ink hover:bg-accent-light"
          >
            원두 둘러보기
          </a>
        </div>

        {!loading && beans.length > 0 && (
          <dl className="grid grid-cols-2 gap-4 rounded bg-sand p-5">
            <div>
              <dt className="text-sm text-stone-600">로스터리</dt>
              <dd className="mt-1 text-3xl font-semibold tabular-nums">{roasteryCount}</dd>
            </div>
            <div>
              <dt className="text-sm text-stone-600">원두</dt>
              <dd className="mt-1 text-3xl font-semibold tabular-nums">{beans.length}</dd>
            </div>
          </dl>
        )}
      </section>

      <section aria-label="둘러보기">
        <ul className="grid gap-4 md:grid-cols-3">
          {SECTIONS.map(({ href, title, description, Icon, ready }) => (
            <li key={href}>
              <a
                href={href}
                className="flex h-full flex-col rounded border border-stone-300 bg-white p-5 transition-colors hover:border-ink"
              >
                <span className="flex items-center justify-between">
                  <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                  <span
                    className={`rounded-sm px-2 py-0.5 text-xs font-medium ${
                      ready ? 'bg-accent text-ink' : 'bg-sand text-stone-700'
                    }`}
                  >
                    {ready ? '이용 가능' : '준비 중'}
                  </span>
                </span>
                <span className="mt-6 block font-serif text-xl font-semibold">{title}</span>
                <span className="mt-2 block text-sm leading-relaxed text-stone-600">{description}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {featured.length > 0 && (
        <section className="mt-16">
          <div className="mb-4 flex items-end justify-between gap-3 border-b border-stone-300 pb-3">
            <h2 className="font-serif text-2xl font-semibold">원두 미리보기</h2>
            <a
              href={BEANS_HREF}
              className="text-sm font-medium text-accent-ink underline underline-offset-2 hover:text-ink"
            >
              전체 보기
            </a>
          </div>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((bean) => (
              <li key={bean.id} className="flex">
                <BeanCard bean={bean} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
