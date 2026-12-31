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
        display: ['"Familjen Grotesk Variable"', '"Familjen Fallback"', 'system-ui', 'sans-serif'],
        sans: ['"Familjen Grotesk Variable"', '"Familjen Fallback"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: {
        site: '120rem',
        prose: '58ch',
      },
      boxShadow: { plate: 'none' },
    },
  },
  plugins: [],
}
