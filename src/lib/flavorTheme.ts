export interface FlavorTheme {
  /** 상단 바, 점 색상 */
  bar: string;
  /** 헤더 배경 (은은한 톤) */
  soft: string;
  /** 헤더 위 글자색 */
  ink: string;
}

export const DEFAULT_THEME: FlavorTheme = { bar: '#A8A29E', soft: '#F1F0ED', ink: '#44403C' };

/**
 * 플레이버 노트 키워드 → 색상 계열.
 * 산미가 느껴지는 과일 계열(감귤, 베리, 핵과·열대)은 포인트 컬러(#D96B43) 주변의 따뜻한 코랄·앰버·레드 톤을 씁니다.
 * 위에서부터 먼저 일치하는 계열이 적용되므로, 겹치는 단어는 순서에 주의하세요.
 * (예: '오렌지 블라썸'은 floral이 citrus보다 위에 있어 floral로 분류)
 */
const GROUPS: { family: string; keywords: string[]; theme: FlavorTheme }[] = [
  {
    // 꽃
    family: '꽃',
    keywords: ['자스민', '쟈스민', '재스민', '장미', '라벤더', '꽃', '플로럴', '블라썸', '엘더', '히비스커스', '아카시아'],
    theme: { bar: '#B79CC4', soft: '#F4EFF7', ink: '#54406A' },
  },
  {
    // 감귤
    family: '감귤',
    keywords: ['레몬', '오렌지', '자몽', '라임', '귤', '유자', '베르가못', '시트러스', '만다린'],
    theme: { bar: '#E8A33D', soft: '#FBEFD7', ink: '#6E4308' },
  },
  {
    // 베리·붉은 과일
    family: '베리',
    keywords: ['베리', '딸기', '체리', '커런트', '석류', '자두', '플럼', '포도'],
    theme: { bar: '#C8505E', soft: '#F8E6E8', ink: '#7C2433' },
  },
  {
    // 와인·발효·향신료
    family: '와인·발효',
    keywords: ['와인', '럼', '위스키', '브랜디', '레이즌', '건포도', '시나몬', '향신료', '정향', '스파이스', '발효'],
    theme: { bar: '#7F4A6B', soft: '#F3EAF0', ink: '#55294A' },
  },
  {
    // 핵과·열대 과일
    family: '핵과·열대 과일',
    keywords: ['복숭아', '피치', '살구', '망고', '파인애플', '패션', '리치', '멜론', '바나나', '열대', '파파야'],
    theme: { bar: '#D96B43', soft: '#F8E4DB', ink: '#8A3412' },
  },
  {
    // 풋과일·차·허브
    family: '차·허브',
    keywords: ['사과', '청포도', '녹차', '허브', '민트', '홍차', '얼그레이', '풀', '잔디'],
    theme: { bar: '#8FAE8B', soft: '#EDF3EC', ink: '#3F5C3C' },
  },
  {
    // 초콜릿·견과·곡물
    family: '초콜릿·견과',
    keywords: ['초콜릿', '초콜렛', '카카오', '코코아', '헤이즐넛', '아몬드', '견과', '땅콩', '호두', '피칸', '캐슈', '곡물', '보리', '스모키', '토스트', '다크'],
    theme: { bar: '#8B6B55', soft: '#F1EAE5', ink: '#4E3A2C' },
  },
  {
    // 단맛(캐러멜·꿀·바닐라)
    family: '캐러멜·단맛',
    keywords: ['꿀', '허니', '캐러멜', '카라멜', '흑설탕', '설탕', '메이플', '시럽', '토피', '바닐라', '밀크', '크림', '당밀'],
    theme: { bar: '#B9895B', soft: '#F3EBE0', ink: '#6E4A25' },
  },
];

export function getFlavorTheme(note: string | undefined): FlavorTheme {
  if (!note) return DEFAULT_THEME;
  const text = note.trim().toLowerCase();
  const hit = GROUPS.find(({ keywords }) => keywords.some((k) => text.includes(k)));
  return hit ? hit.theme : DEFAULT_THEME;
}

/** 플레이버 계열 이름 목록 (마이페이지 취향 선택, 추천에 사용) */
export const FLAVOR_FAMILIES: { name: string; color: string }[] = GROUPS.map((g) => ({ name: g.family, color: g.theme.bar }));

/** 노트 하나가 속한 계열 이름. 어디에도 속하지 않으면 null */
export function getFlavorFamily(note: string): string | null {
  const text = note.trim().toLowerCase();
  return GROUPS.find(({ keywords }) => keywords.some((k) => text.includes(k)))?.family ?? null;
}
