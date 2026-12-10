import type { Article } from '../types';

/** 최신 글이 위로 */
export function sortArticles(list: Article[]): Article[] {
  return [...list].sort((a, b) => b.published_at.localeCompare(a.published_at));
}

/** '이번 달의 칼럼': is_featured 중 가장 최신 글, 없으면 전체에서 가장 최신 글 */
export function pickFeatured(sorted: Article[]): Article | undefined {
  return sorted.find((a) => a.is_featured) ?? sorted[0];
}

export type BodyBlock = { type: 'heading'; text: string } | { type: 'paragraph'; text: string };

/** 본문 문자열 → 문단/소제목 목록. 빈 줄로 문단을 나누고 '## '로 시작하면 소제목입니다. */
export function parseBody(body: string): BodyBlock[] {
  return body
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map(
      (chunk): BodyBlock =>
        chunk.startsWith('## ')
          ? { type: 'heading', text: chunk.slice(3).trim() }
          : { type: 'paragraph', text: chunk },
    );
}
