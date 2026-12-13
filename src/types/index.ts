/** Supabase `roasteries` 테이블 */
export interface Roastery {
  id: string;
  /** 주소용 이름 (예: monochrome-kenya-kiambu-aa). 없으면 id로 주소를 만듭니다. */
  slug?: string | null;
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
  /** 주소용 이름 (예: monochrome-kenya-kiambu-aa). 없으면 id로 주소를 만듭니다. */
  slug?: string | null;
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

export type SortKey = 'default' | 'price-asc' | 'per100g-asc' | 'roastery';

/** Supabase `articles` 테이블 (칼럼, 커피 노트) */
export interface Article {
  id: string;
  /** 주소용 이름 (예: monochrome-kenya-kiambu-aa). 없으면 id로 주소를 만듭니다. */
  slug?: string | null;
  title: string;
  /** 목록과 홈에 보이는 한두 문장 요약 */
  excerpt: string;
  /** 예: 칼럼, 산지, 가공, 추출, 보관 */
  category: string;
  /** 본문. 빈 줄로 문단을 나누고, '## '로 시작하는 줄은 소제목이 됩니다. */
  body: string;
  cover_image_url: string | null;
  author: string | null;
  /** YYYY-MM-DD */
  published_at: string;
  /** 홈의 '이번 달의 칼럼'에 올릴 글 */
  is_featured: boolean;
  is_published: boolean;
}

/** Supabase `profiles` 테이블 (회원 1명당 1행, auth.users 와 같은 id) */
export interface Profile {
  id: string;
  nickname: string | null;
  marketing_opt_in: boolean;
  /** 커피 취향 (마이페이지에서 선택) */
  preferred_roast_levels: string[];
  preferred_processes: string[];
  preferred_flavors: string[];
  brew_methods: string[];
  /** 필수 약관에 동의한 시각 */
  terms_agreed_at: string | null;
  created_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  created_at: string;
}

export type ProfileUpdate = Partial<
  Pick<
    Profile,
    'nickname' | 'marketing_opt_in' | 'preferred_roast_levels' | 'preferred_processes' | 'preferred_flavors' | 'brew_methods'
  >
>;
