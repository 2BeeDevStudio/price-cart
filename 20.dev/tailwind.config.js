import colors from 'tailwindcss/colors'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // 그걸왜사: 크림 바탕 + 검정 굵은 선 + 라임 포인트
        brand: {
          DEFAULT: '#141414',
          dark: '#000000',
          light: '#A8A29A',
        },
        lime: {
          DEFAULT: '#D8FF3C',
          dark: '#C2EB20',
          soft: '#F3FFCC',
        },
        canvas: '#F4F1EA',
        // 크림 바탕에 맞게 파란 기 없는 회색
        slate: colors.stone,
        ink: '#141414',
      },
      fontFamily: {
        // 금액 숫자: 고정폭 (자릿수가 바뀌어도 흔들리지 않게)
        num: ['ui-monospace', 'SFMono-Regular', '"SF Mono"', 'Menlo', 'Consolas', '"Roboto Mono"', 'monospace'],
      },
      boxShadow: {
        // 흰 카드: 그림자 대신 얇은 선
        card: '0 0 0 1px #E4DFD4',
        // 주인공 카드·주 버튼: 굵은 검정 선 + 딱딱한 그림자
        hero: '0 0 0 2px #141414, 4px 4px 0 2px #141414',
        line: '0 0 0 2px #141414',
      },
    },
  },
  plugins: [],
}
