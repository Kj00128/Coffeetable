import { ArrowRight, BookOpen, Coffee, Store } from 'lucide-react';
import { ArticleRow } from '../components/ArticleRow';
import { CoverImage } from '../components/CoverImage';
import { ErrorBox } from '../components/ErrorBox';
import type { useArticles } from '../hooks/useArticles';
import { BEANS_HREF, NOTES_HREF, RECIPES_HREF, ROASTERIES_HREF, noteHref } from '../hooks/useRoute';
import { formatDate } from '../lib/format';

interface Props {
  notes: ReturnType<typeof useArticles>;
  beanCount: number;
  roasteryCount: number;
  catalogLoading: boolean;
}

const SECTIONS = [
  {
    href: BEANS_HREF,
    label: 'Beans',
    title: '원두',
    description: '산지, 가공 방식, 배전도, 플레이버 노트로 여러 로스터리의 원두를 비교해 보세요.',
    Icon: Coffee,
    ready: true,
  },
  {
    href: ROASTERIES_HREF,
    label: 'Roasteries',
    title: '로스터리',
    description: '로스터리를 목록과 지도로 둘러보고, 각 로스터리의 원두를 확인해 보세요.',
    Icon: Store,
    ready: true,
  },
  {
    href: RECIPES_HREF,
    label: 'Recipes',
    title: '레시피',
    description: '원두별 추출 레시피를 공유하고, 마음에 드는 레시피를 따라 해 보세요.',
    Icon: BookOpen,
    ready: false,
  },
];

/** 'Vol. 2026.12' 처럼 발행 월을 표시 */
function issueLabel(date: string) {
  const [year, month] = date.slice(0, 10).split('-');
  return year && month ? `Vol. ${year}.${month}` : '';
}

/** 메인: 소개 + 섹션 바로가기, 그 아래로 이번 달의 칼럼과 최근 노트 */
export function HomePage({ notes, beanCount, roasteryCount, catalogLoading }: Props) {
  const { status, articles, featured } = notes;
  const recent = articles.filter((a) => a.id !== featured?.id).slice(0, 3);

  return (
    <>
      {/* 소개 */}
      <section className="grid gap-10 pb-14 pt-10 sm:pt-16 xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-end">
        <div>
          <p className="eyebrow">Specialty Coffee Index</p>
          <h1 className="display mt-5 text-[2.1rem] leading-[1.35] sm:text-[3.25rem]">
            국내 스페셜티 커피,
            <br />
            원두부터 레시피까지
          </h1>
          <p className="mt-7 max-w-2xl text-[17px] leading-[1.95] text-stone-700 sm:text-lg">
            여러 로스터리의 원두를 한곳에서 비교하고, 로스터리와 카페를 알아보고, 추출 레시피까지 나눌 수 있는
            공간이에요. 구매는 각 로스터리 공식몰에서 진행됩니다.
          </p>
          <a
            href={BEANS_HREF}
            className="mt-9 inline-flex items-center gap-2 bg-accent px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-ink hover:bg-accent-light"
          >
            원두 둘러보기
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>

        {!catalogLoading && beanCount > 0 && (
          <dl className="grid grid-cols-2 border border-stone-300 bg-sand/40">
            <div className="border-r border-stone-300 p-5">
              <dt className="eyebrow">로스터리</dt>
              <dd className="mt-3 font-mono text-4xl font-light tabular-nums">{roasteryCount}</dd>
            </div>
            <div className="p-5">
              <dt className="eyebrow">원두</dt>
              <dd className="mt-3 font-mono text-4xl font-light tabular-nums">{beanCount}</dd>
            </div>
          </dl>
        )}
      </section>

      {/* 섹션 바로가기 */}
      <section aria-label="둘러보기" className="pb-20">
        <ul className="grid gap-5 md:grid-cols-3">
          {SECTIONS.map(({ href, label, title, description, Icon, ready }) => (
            <li key={href} className="flex">
              <a
                href={href}
                className="group flex w-full flex-col border border-stone-300 bg-paper p-6 transition-colors hover:border-ink"
              >
                <span className="flex items-center justify-between">
                  <span className="eyebrow">{label}</span>
                  <span
                    className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                      ready ? 'bg-accent text-ink' : 'bg-sand text-stone-700'
                    }`}
                  >
                    {ready ? '이용 가능' : '준비 중'}
                  </span>
                </span>
                <Icon size={26} strokeWidth={1.25} className="mt-8" aria-hidden="true" />
                <span className="mt-4 block text-2xl group-hover:text-accent-ink">{title}</span>
                <span className="mt-3 block flex-1 text-[15px] leading-[1.85] text-stone-600">{description}</span>
                <span className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-600 group-hover:text-ink">
                  바로 가기
                  <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 칼럼 (예전 원두 미리보기 자리) */}
      <section className="border-t border-ink pb-16 pt-12" aria-labelledby="featured-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{featured ? issueLabel(featured.published_at) : 'Notes'}</p>
            <h2 id="featured-heading" className="display mt-3 text-[1.75rem] leading-tight sm:text-4xl">
              이번 달의 칼럼
            </h2>
          </div>
          <a
            href={NOTES_HREF}
            className="shrink-0 font-mono text-xs uppercase tracking-[0.18em] text-stone-600 hover:text-ink"
          >
            전체 보기
          </a>
        </div>

        {status === 'loading' && (
          <div className="mt-10 h-48 bg-sand/50" aria-busy="true" aria-label="칼럼을 불러오는 중" />
        )}

        {status === 'error' && (
          <div className="mt-10">
            <ErrorBox title="칼럼을 불러오지 못했어요." message={notes.errorMessage} onRetry={notes.retry} />
          </div>
        )}

        {status === 'ready' && !featured && (
          <p className="mt-10 border-t border-stone-300 pt-8 text-lg text-stone-600">아직 발행된 칼럼이 없어요.</p>
        )}

        {status === 'ready' && featured && (
          <article
            className={`mt-10 grid gap-10 border-t border-stone-300 pt-10 lg:gap-14 ${
              featured.cover_image_url ? 'lg:grid-cols-[minmax(0,1fr)_15rem]' : ''
            }`}
          >
            <div>
              <p className="eyebrow">
                {featured.category} <span aria-hidden="true">·</span>{' '}
                <time dateTime={featured.published_at}>{formatDate(featured.published_at)}</time>
              </p>
              <h3 className="mt-4 text-[1.6rem] leading-snug sm:text-[2rem]">
                <a href={noteHref(featured.id)} className="hover:text-accent-ink">
                  {featured.title}
                </a>
              </h3>
              {featured.excerpt && (
                <p className="mt-5 max-w-2xl text-[17px] leading-[1.95] text-stone-700">{featured.excerpt}</p>
              )}
              <a
                href={noteHref(featured.id)}
                className="mt-7 inline-flex items-center gap-2 border-b border-ink pb-1 font-mono text-xs uppercase tracking-[0.2em] hover:border-accent hover:text-accent-ink"
              >
                칼럼 읽기
                <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>

            {/* 사진은 오른쪽 좁은 칸에 작게. 없으면 생략 */}
            <CoverImage src={featured.cover_image_url} alt="" className="aspect-[4/5] max-w-xs lg:max-w-none" />
          </article>
        )}

        {status === 'ready' && recent.length > 0 && (
          <div className="mt-14">
            <h3 className="eyebrow pb-4 font-semibold text-ink">최근 노트</h3>
            {recent.map((article) => (
              <ArticleRow key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
