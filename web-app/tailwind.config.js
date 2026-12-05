/** @type {import('tailwindcss').Config} */
/*
 * NeuroRecover design tokens
 * ---------------------------------------------------------------
 * ink / tide  (primary)  deep clinical blue-green, used for text, chrome, panels
 * linen       (warm)     cool neutral greys; page background is warm-50 (#F1F3EF)
 * putty                  the five therapy-putty colours; one per exercise
 * accent                 putty coral, reserved for fingertips, alerts and emphasis
 * signal                 putty yellow, the primary call-to-action colour
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Atkinson Hyperlegible Next Variable"', '"Atkinson Hyperlegible Next"', '"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', '"Atkinson Hyperlegible Next"', 'system-ui', 'sans-serif'],
        mono: ['"Atkinson Hyperlegible Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        primary: {
          50: '#eef5f7', 100: '#d9e9ee', 200: '#b3d3dd', 300: '#82b4c5',
          400: '#4e90a8', 500: '#2c768f', 600: '#1f6178', 700: '#174b5e',
          800: '#123a4a', 900: '#0e2433', 950: '#081822',
        },
        accent: {
          50: '#fff1f0', 100: '#ffe0de', 200: '#ffc4c0', 300: '#ff9e98',
          400: '#f87570', 500: '#e5504b', 600: '#c93b37', 700: '#a62e2b',
          800: '#852927', 900: '#6d2624', 950: '#3b0f0e',
        },
        signal: {
          100: '#fff4d1', 200: '#ffe7a0', 300: '#ffd866', 400: '#ffcb47', 500: '#f2b51d', 600: '#cf930a',
        },
        putty: {
          blue: '#4a86e8', yellow: '#ffcb47', coral: '#f0605d', green: '#36b37e', lilac: '#9b87f5',
        },
        // legacy names kept so older classes still resolve
        blush: { 100: '#ffe0de', 200: '#ffc4c0', 300: '#ff9e98' },
        marigold: { 300: '#ffd866', 400: '#ffcb47', 500: '#f2b51d' },
        warm: {
          50: '#f1f3ef', 100: '#e8ebe6', 200: '#dadfd8', 300: '#c3c9c1',
          400: '#8e978f', 500: '#677169', 600: '#525b55', 700: '#3f4843',
          800: '#2d3531', 900: '#1d2422', 950: '#111816',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(14,36,51,0.06), 0 2px 8px -2px rgba(14,36,51,0.06)',
        card: '0 2px 4px rgba(14,36,51,0.05), 0 12px 28px -12px rgba(14,36,51,0.18)',
        elevated: '0 4px 10px rgba(14,36,51,0.06), 0 24px 56px -20px rgba(14,36,51,0.32)',
        'glow-primary': '0 0 0 4px rgba(44,118,143,0.18)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.5s ease-out both',
        'scale-in': 'scaleIn 0.18s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { '0%': { opacity: '0', transform: 'scale(0.97)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        pulseSoft: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.7' } },
      },
    },
  },
  plugins: [],
}
