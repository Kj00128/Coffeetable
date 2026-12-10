import { useMemo, useState } from 'react';
import { ArticleRow } from '../components/ArticleRow';
import { ErrorBox } from '../components/ErrorBox';
import { PageHeading } from '../components/PageHeading';
import type { useArticles } from '../hooks/useArticles';

/** 칼럼 목록 (#/notes) */
export function NotesPage({ notes }: { notes: ReturnType<typeof useArticles> }) {
  const [category, setCategory] = useState<string | null>(null);

  const categories = useMemo(() => [...new Set(notes.articles.map((a) => a.category))], [notes.articles]);
  const list = category ? notes.articles.filter((a) => a.category === category) : notes.articles;

  return (
    <>
      <PageHeading
        eyebrow="Notes"
        title="칼럼"
        description="산지와 가공, 추출과 보관까지. 커피를 고르고 마실 때 도움이 되는 이야기를 모았어요."
      />

      {notes.status === 'loading' && <div className="h-64 bg-sand/50" aria-busy="true" aria-label="칼럼을 불러오는 중" />}

      {notes.status === 'error' && (
        <ErrorBox title="칼럼을 불러오지 못했어요." message={notes.errorMessage} onRetry={notes.retry} />
      )}

      {notes.status === 'ready' && notes.articles.length === 0 && (
        <p className="border-t border-stone-300 pt-8 text-lg text-stone-600">아직 발행된 칼럼이 없어요.</p>
      )}

      {notes.status === 'ready' && notes.articles.length > 0 && (
        <>
          {categories.length > 1 && (
            <div role="group" aria-label="분류" className="mb-8 flex flex-wrap gap-x-5 gap-y-2">
              {[null, ...categories].map((c) => {
                const active = category === c;
                return (
                  <button
                    key={c ?? 'all'}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(c)}
                    className={`border-b pb-1 font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
                      active ? 'border-ink text-ink' : 'border-transparent text-stone-500 hover:text-ink'
                    }`}
                  >
                    {c ?? '전체'}
                  </button>
                );
              })}
            </div>
          )}

          <div className="pb-16">
            {list.map((article) => (
              <ArticleRow key={article.id} article={article} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
