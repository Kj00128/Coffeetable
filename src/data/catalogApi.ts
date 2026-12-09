import { supabase } from '../lib/supabase';
import { mockBeans, mockRoasteries } from './mockData';
import type { Bean, CatalogData, Roastery } from '../types';

/** DB의 null/빈 문자열/숫자 문자열 등을 UI가 기대하는 형태로 맞춥니다. */
function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function normalizeRoastery(r: Roastery): Roastery {
  return {
    ...r,
    logo_url: r.logo_url || null,
    address: r.address || null,
    latitude: toNumberOrNull(r.latitude),
    longitude: toNumberOrNull(r.longitude),
    is_partner: Boolean(r.is_partner),
  };
}

function normalizeBean(b: Bean): Bean {
  return {
    ...b,
    flavor_notes: b.flavor_notes ?? [],
    price: Number(b.price),
    weight_g: Number(b.weight_g),
    image_url: b.image_url || null,
    brew_guide: b.brew_guide || null,
  };
}

/**
 * Supabase 환경변수가 있으면 DB에서, 없으면 목업 데이터에서 불러옵니다.
 * 환경변수는 있는데 조회가 실패하면 목업으로 숨기지 않고 오류를 던집니다.
 */
export async function fetchCatalog(): Promise<CatalogData> {
  if (!supabase) {
    return { roasteries: mockRoasteries, beans: mockBeans, source: 'mock' };
  }

  const [roasteriesRes, beansRes] = await Promise.all([
    supabase.from('roasteries').select('*').order('name'),
    supabase.from('beans').select('*').order('name'),
  ]);

  if (roasteriesRes.error) throw new Error(roasteriesRes.error.message);
  if (beansRes.error) throw new Error(beansRes.error.message);

  return {
    roasteries: ((roasteriesRes.data ?? []) as Roastery[]).map(normalizeRoastery),
    beans: ((beansRes.data ?? []) as Bean[]).map(normalizeBean),
    source: 'supabase',
  };
}
