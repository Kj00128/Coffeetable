import type { SortKey } from '../types';

/** 약 → 강 순서. 배전도 필터 정렬과 로스트 스케일 표시에 사용 */
export const ROAST_LEVELS: readonly string[] = ['약배전', '중약배전', '중배전', '강배전'];

/** 가공 방식 필터의 기본 표시 순서. 목록에 없는 값은 뒤에 가나다순으로 붙습니다. */
export const PROCESS_ORDER: readonly string[] = ['워시드', '내추럴', '허니', '무산소'];

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'default', label: '기본순' },
  { value: 'price-asc', label: '가격 낮은순' },
  { value: 'per100g-asc', label: '100g당 가격순' },
  { value: 'roastery', label: '로스터리별' },
];

export function sortByOrder(values: string[], order: readonly string[]): string[] {
  const rank = (v: string) => {
    const i = order.indexOf(v);
    return i === -1 ? order.length : i;
  };
  return [...values].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'ko'));
}
