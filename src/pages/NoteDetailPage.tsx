import { useEffect, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ArticleRow } from '../components/ArticleRow';
import { CoverImage } from '../components/CoverImage';
import { APP_NAME } from '../constants';
import { NOTES_HREF, backToNotes } from '../hooks/useRoute';
import { parseBody } from '../lib/articles';
import { formatDate } from '../lib/format';
import type { Article } from '../types';

interface Props {
  article: Article;
  /** 아래 '다른 칼럼'에 보여줄 글 목록 (최신순) */
  others: Article[];
}

/** 칼럼 본문 (#/notes/<id>) */
export function NoteDetailPage({ article, others }: Props) {
  const blocks = useMemo(() => parseBody(article.body), [article.body]);
  const more = others.filter((a) => a.id !== article.id).slice(0, 3);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${article.title} - ${APP_NAME}`;
    return () => {
      document.title = previousTitle;
    };
  }, [article.title]);

  return (
    <article className="pb-16">
      <a
        href={NOTES_HREF}
        onClick={backToNotes}
        className="inline-flex items-center gap-2 py-2 font-mono text-xs uppercase tracking-[0.18em] text-stone-600 hover:text-ink"
      >
        <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
        칼럼 목록
      </a>

      <header className="max-w-3xl pb-10 pt-8 sm:pt-12">
        <p className="eyebrow">
          {article.category} <span aria-hidden="true">·</span>{' '}
          <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
          {article.author && (
            <>
              {' '}
              <span aria-hidden="true">·</span> {article.author}
            </>
          )}
        </p>
        <h1 className="mt-5 text-[2rem] font-normal leading-snug sm:text-[2.75rem]">{article.title}</h1>
        {article.excerpt && <p className="mt-6 text-lg leading-[1.9] text-stone-600">{article.excerpt}</p>}
      </header>

      <CoverImage src={article.cover_image_url} alt="" className="mb-12 aspect-[3/2] max-w-xl" />

      <div className="max-w-2xl border-t border-stone-300 pt-10">
        {blocks.map((block, i) =>
          block.type === 'heading' ? (
            <h2 key={i} className="mb-4 mt-12 text-xl leading-snug first:mt-0 sm:text-[1.375rem]">
              {block.text}
            </h2>
          ) : (
            <p key={i} className="mb-6 whitespace-pre-line text-[1.0625rem] leading-[2] text-stone-800">
              {block.text}
            </p>
          ),
        )}
      </div>

      {more.length > 0 && (
        <section className="mt-20" aria-labelledby="more-notes">
          <h2 id="more-notes" className="eyebrow pb-4 font-semibold text-ink">
            다른 칼럼
          </h2>
          {more.map((a) => (
            <ArticleRow key={a.id} article={a} />
          ))}
        </section>
      )}
    </article>
  );
}
