import { supabase } from '../lib/supabase';
import { mockArticles } from './mockArticles';
import type { Article } from '../types';

function normalizeArticle(a: Article): Article {
  return {
    ...a,
    excerpt: a.excerpt ?? '',
    category: a.category || '칼럼',
    body: a.body ?? '',
    cover_image_url: a.cover_image_url || null,
    author: a.author || null,
    published_at: String(a.published_at ?? ''),
    is_featured: Boolean(a.is_featured),
    is_published: a.is_published !== false,
  };
}

/** Supabase 환경변수가 있으면 DB에서, 없으면 샘플 칼럼에서 불러옵니다. */
export async function fetchArticles(): Promise<Article[]> {
  if (!supabase) return mockArticles.filter((a) => a.is_published);

  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as Article[]).map(normalizeArticle);
}
