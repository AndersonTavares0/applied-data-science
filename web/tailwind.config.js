/** @type {import('tailwindcss').Config} */
const channel = (name) => `rgb(var(--${name}-rgb) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: channel('paper'),
        surface: channel('surface'),
        'surface-2': channel('surface-2'),
        ink: channel('ink'),
        'ink-soft': channel('ink-soft'),
        muted: channel('muted'),
        rule: channel('rule'),
        brand: channel('brand'),
        'brand-strong': channel('brand-strong'),
        accent: channel('accent'),
        late: channel('late'),
        danger: channel('danger'),
        ok: channel('ok'),
        grid: channel('grid'),
        'chart-on-time': channel('chart-on-time'),
        'chart-late': channel('chart-late'),
        'chart-non-delivery': channel('chart-non-delivery'),
        'chart-null': channel('chart-null'),
        'chart-alt': channel('chart-alt'),
        'chart-accent': channel('chart-accent'),
        'chart-ref': channel('chart-ref'),
      },
      fontFamily: {
        display: ['"Source Serif 4 Variable"', '"Source Serif 4"', '"Source Serif 4 Fallback"', 'Georgia', 'serif'],
        sans: ['"Geist Variable"', 'Geist', '"Geist Fallback"', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono Variable"', '"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: {
        site: '75rem',
        prose: '70ch',
      },
      boxShadow: {
        plate: '0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px -16px rgb(15 23 42 / 0.18)',
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        rise: 'rise 500ms cubic-bezier(0.16, 1, 0.3, 1) both',
      },
    },
  },
  plugins: [],
}
