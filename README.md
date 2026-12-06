# Bean Index

국내 스페셜티 로스터리의 원두를 한곳에서 탐색하고 비교하는 웹사이트 1차 MVP입니다.
React + TypeScript + Vite + Tailwind CSS + Supabase + lucide-react.

## 실행

```bash
npm install
npm run dev
```

`.env` 없이 실행하면 `src/data/mockData.ts`의 샘플 데이터(가상 로스터리 4곳, 원두 12개)로 동작합니다.

## Supabase 연결

1. Supabase SQL Editor에서 `supabase/schema.sql`을 실행합니다. (테이블 생성 + 공개 읽기 전용 RLS 정책)
2. `.env.example`을 `.env`로 복사하고 값을 채웁니다.

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

3. 개발 서버를 다시 시작하면 DB 데이터를 불러옵니다.
   환경변수는 있는데 조회에 실패하면 목업으로 대체하지 않고 오류 화면과 "다시 시도" 버튼을 보여줍니다.

## 폴더 구조

```
src/
  types/index.ts            Roastery, Bean 등 타입 (DB 스키마와 1:1)
  lib/
    supabase.ts             클라이언트 설정 (환경변수 없으면 null)
    flavorTheme.ts          첫 플레이버 노트 → 카드 헤더 색상 매핑
    format.ts               가격, 용량, 100g당 환산가
    options.ts              배전도 순서, 가공 방식 순서, 정렬 옵션
  data/
    mockData.ts             샘플 데이터 (image_url, brew_guide 모두 null)
    catalogApi.ts           Supabase 또는 목업에서 불러오기
  hooks/
    useCatalog.ts           로딩, 오류, 데이터 상태
    useBeanExplorer.ts      검색, 필터, 정렬
  components/
    BeanCard.tsx            이미지 유무에 따라 분기하는 하이브리드 카드
    BeanDetailModal.tsx     상세 (모바일 전체 화면, 데스크톱 우측 드로어)
    FilterPanel.tsx, SearchBar.tsx, SortSelect.tsx, Badge.tsx, FlavorTag.tsx, RoastScale.tsx, Header.tsx
  App.tsx
```

## 동작 메모

- **카드 분기**: `image_url`이 null이거나 이미지 로딩에 실패하면 컬러 헤더 바 스펙 카드로, 있으면 4:3 사진 카드로 표시합니다.
- **검색**: 원두명, 산지, 플레이버 노트를 대상으로 하며, 공백으로 나눈 검색어가 모두 포함된 원두만 보여줍니다.
- **필터**: 로스터리, 가공 방식, 배전도는 각각 복수 선택이 가능합니다. 같은 그룹 안에서는 OR, 그룹 사이에서는 AND로 적용됩니다.
- **정렬**: 어떤 정렬이든 품절 원두는 뒤로 보냅니다. 기본순은 데이터 순서를 유지합니다.
- **추출 가이드**: `brew_guide`가 있을 때만 상세 모달에 섹션이 나타납니다. 확인하려면 목업 원두 하나에 문자열을 넣어 보세요.
- **사진 확인**: 목업 원두의 `image_url`에 이미지 주소를 넣으면 사진 카드가 표시됩니다.
- 앱 이름(`Bean Index`)은 임시입니다. `src/constants.ts`와 `index.html`의 title을 바꾸면 됩니다.
- Supabase 조회는 기본 1,000행까지입니다. 원두가 그보다 많아지면 페이지네이션이 필요합니다.
