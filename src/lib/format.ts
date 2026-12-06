export const formatKRW = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}원`;

export const formatWeight = (g: number) => `${g.toLocaleString('ko-KR')}g`;

/** 100g당 환산가(원). 용량 정보가 올바르지 않으면 null */
export function pricePer100g(price: number, weightG: number): number | null {
  if (!Number.isFinite(price) || !Number.isFinite(weightG) || weightG <= 0) return null;
  return Math.round((price / weightG) * 100);
}
