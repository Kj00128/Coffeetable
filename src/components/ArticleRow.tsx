import { noteHref } from '../hooks/useRoute';
import { formatDate } from '../lib/format';
import type { Article } from '../types';

/** 칼럼 목록의 한 줄: 왼쪽에 날짜와 분류, 오른쪽에 제목과 요약 */
export function ArticleRow({ article }: { article: Article }) {
  return (
    <article className="group relative grid gap-2 border-t border-stone-300 py-7 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-8">
      <p className="eyebrow flex gap-3 sm:flex-col sm:gap-1.5">
        <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
        <span className="text-stone-500">{article.category}</span>
      </p>
      <div>
        <h3 className="text-xl leading-snug sm:text-[1.375rem]">
          <a
            href={noteHref(article.id)}
            className="outline-none after:absolute after:inset-0 group-hover:text-accent-ink focus-visible:underline"
          >
            {article.title}
          </a>
        </h3>
        {article.excerpt && (
          <p className="mt-2 max-w-2xl text-[0.9375rem] leading-[1.85] text-stone-600">{article.excerpt}</p>
        )}
      </div>
    </article>
  );
}
