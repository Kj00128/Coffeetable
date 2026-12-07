/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // 배경: 퓨어 알라바스터
        paper: '#FAFAFA',
        // 메인: 차콜 슬레이트 (텍스트, 네비게이션 바, 주요 버튼)
        ink: '#1E1E20',
        // 서브: 웜 스톤 (원두 상세 배경, 필터 영역 구분)
        sand: '#E5E2DC',
        // 포인트: 테라코타 코랄 (DEFAULT) + 변형
        accent: {
          DEFAULT: '#D96B43',
          light: '#E37E59', // 호버
          ink: '#A8451F', // 밝은 배경 위 링크 글자 (대비 확보용 진한 톤)
        },
      },
      fontFamily: {
        sans: [
          '"Pretendard Variable"',
          'Pretendard',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          '"Apple SD Gothic Neo"',
          '"Noto Sans KR"',
          '"Malgun Gothic"',
          'sans-serif',
        ],
        serif: ['"Noto Serif KR"', '"Nanum Myeongjo"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
