export const formatKRW = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}원`;

export const formatWeight = (g: number) => `${g.toLocaleString('ko-KR')}g`;

/** 100g당 환산가(원). 용량 정보가 올바르지 않으면 null */
export function pricePer100g(price: number, weightG: number): number | null {
  if (!Number.isFinite(price) || !Number.isFinite(weightG) || weightG <= 0) return null;
  return Math.round((price / weightG) * 100);
}

/** '2026-12-01' 또는 ISO 날짜 → '2026.12.01' (시간대 변환 없이 날짜 부분만 사용) */
export function formatDate(value: string): string {
  const date = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.replace(/-/g, '.') : value;
}
