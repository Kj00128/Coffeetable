/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // 배경: 퓨어 알라바스터
        paper: '#FAFAFA',
        // 메인: 차콜 슬레이트 (텍스트, 네비게이션, 주요 버튼)
        ink: '#1E1E20',
        // 서브: 웜 스톤 (상세 배경, 필터 영역 구분)
        sand: '#E5E2DC',
        // 포인트: 테라코타 코랄 (DEFAULT) + 변형
        accent: {
          DEFAULT: '#D96B43',
          light: '#E37E59', // 호버
          ink: '#A8451F', // 밝은 배경 위 링크 글자 (대비 확보용 진한 톤)
        },
      },
      fontFamily: {
        // 본문과 제목: 명조 (에디토리얼 느낌)
        serif: ['"Noto Serif KR"', '"Nanum Myeongjo"', 'Georgia', 'serif'],
        // 라벨, 날짜, 가격: 타자기 느낌의 고정폭 (한글은 Pretendard로 표시)
        mono: ['"IBM Plex Mono"', '"Pretendard Variable"', 'Pretendard', 'ui-monospace', 'monospace'],
        // 입력창, 작은 태그 등 정보성 UI
        sans: [
          '"Pretendard Variable"',
          'Pretendard',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          '"Apple SD Gothic Neo"',
          '"Noto Sans KR"',
          'sans-serif',
        ],
      },
      // 각진 모서리. 알약 모양 태그와 점은 rounded-full 로 그대로 둥글게 유지됩니다.
      borderRadius: {
        DEFAULT: '0px',
        sm: '0px',
      },
    },
  },
  plugins: [],
};
