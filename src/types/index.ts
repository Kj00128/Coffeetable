/** Supabase `roasteries` 테이블 */
export interface Roastery {
  id: string;
  name: string;
  region: string;
  website_url: string;
  description: string;
  logo_url: string | null;
  /** 지도 표시용. 없으면 목록에서만 보입니다. */
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  is_partner: boolean;
}

/** Supabase `beans` 테이블 */
export interface Bean {
  id: string;
  roastery_id: string;
  name: string;
  origin: string;
  variety: string;
  process: string;
  roast_level: string;
  flavor_notes: string[];
  price: number;
  weight_g: number;
  product_url: string;
  is_available: boolean;
  image_url: string | null;
  brew_guide: string | null;
}

/** UI에서 사용하는, 로스터리 정보가 합쳐진 원두 */
export interface BeanWithRoastery extends Bean {
  roastery: Roastery;
}

export interface CatalogData {
  roasteries: Roastery[];
  beans: Bean[];
  source: 'supabase' | 'mock';
}

export type SortKey = 'default' | 'price-asc' | 'per100g-asc';
