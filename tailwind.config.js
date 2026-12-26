import animate from 'tailwindcss-animate'

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // 本文は教育現場で採用の多いUDフォント、児童画面の見出しは丸ゴシック
        sans: ['"BIZ UDPGothic"', '"Hiragino Sans"', '"Noto Sans JP"', 'sans-serif'],
        round: ['"M PLUS Rounded 1c"', '"Hiragino Maru Gothic ProN"', '"BIZ UDPGothic"', 'sans-serif'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
        secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
        destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
        muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
        popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
        // 3ステップの色は児童画面・先生画面で共通。色だけで意味を伝えず必ずラベルを添える
        doubt: { DEFAULT: '#D43F2A', soft: '#FFE9E4', deep: '#9E2A19' },
        research: { DEFAULT: '#1D6BD6', soft: '#E3EFFF', deep: '#124A99' },
        explain: { DEFAULT: '#0F7F5A', soft: '#DDF5EA', deep: '#0A5A40' },
        sun: { DEFAULT: '#FFD23F', soft: '#FFF4CC', deep: '#7A5600' },
        board: { DEFAULT: '#1F5A48', deep: '#174537' },
        ink: '#1E2A4A',
        paper: '#EFF5FC',
      },
      borderRadius: { lg: 'var(--radius)', md: 'calc(var(--radius) - 2px)', sm: 'calc(var(--radius) - 4px)' },
      keyframes: {
        stick: {
          '0%': { transform: 'rotate(8deg) scale(1.5)', opacity: '0' },
          '100%': { transform: 'rotate(-3deg) scale(1)', opacity: '1' },
        },
        draw: { to: { strokeDashoffset: '0' } },
      },
      animation: { stick: 'stick 180ms ease-out both', draw: 'draw 1.4s ease-in-out both' },
    },
  },
  plugins: [animate],
}
