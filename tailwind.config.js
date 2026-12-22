const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;
// Apple-style text styles: each size carries its own leading and tracking (tighter as type grows).
const t = (size, lh, track, weight) => [size, {lineHeight: lh, letterSpacing: track, ...(weight ? {fontWeight: weight} : {})}];

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: c('canvas'),
        surface: c('surface'),
        raised: c('raised'),
        fill: c('fill'),
        label: c('label'),
        secondary: c('secondary'),
        tertiary: c('tertiary'),
        separator: c('separator'),
        tint: c('tint'),
        'tint-ink': c('tint-ink'),
        danger: c('danger'),
        warn: c('warn'),
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'large-title': t('34px', '41px', '-0.022em', '700'),
        title1: t('28px', '34px', '-0.02em', '700'),
        title2: t('22px', '28px', '-0.017em', '600'),
        title3: t('20px', '25px', '-0.015em', '600'),
        headline: t('17px', '22px', '-0.012em', '600'),
        'body-lg': t('17px', '24px', '-0.012em'),
        body: t('15px', '22px', '-0.006em'),
        callout: t('16px', '21px', '-0.01em'),
        subhead: t('14px', '20px', '-0.004em'),
        footnote: t('13px', '18px', '-0.002em'),
        caption: t('12px', '16px', '0'),
        micro: t('11px', '13px', '0.02em', '600'),
      },
      borderRadius: {card: '14px', sheet: '20px'},
      boxShadow: {
        card: '0 0 0 0.5px rgb(var(--separator) / 0.9), 0 1px 2px rgb(0 0 0 / 0.04)',
        float: '0 0 0 0.5px rgb(var(--separator) / 1), 0 18px 40px -12px rgb(0 0 0 / 0.22), 0 2px 6px rgb(0 0 0 / 0.06)',
        window: '0 0 0 0.5px rgb(0 0 0 / 0.08), 0 30px 60px -20px rgb(0 0 0 / 0.28), 0 8px 20px -8px rgb(0 0 0 / 0.12)',
      },
      keyframes: {
        'fade-in': {from: {opacity: 0}, to: {opacity: 1}},
        rise: {from: {opacity: 0, transform: 'translateY(6px) scale(0.985)'}, to: {opacity: 1, transform: 'none'}},
        pop: {'0%': {transform: 'scale(0.6)'}, '70%': {transform: 'scale(1.12)'}, '100%': {transform: 'scale(1)'}},
        sheet: {from: {transform: 'translateY(100%)'}, to: {transform: 'none'}},
      },
      animation: {
        'fade-in': 'fade-in 160ms ease-out',
        rise: 'rise 240ms cubic-bezier(0.2, 0.9, 0.25, 1)',
        pop: 'pop 260ms cubic-bezier(0.3, 1.4, 0.5, 1)',
        sheet: 'sheet 300ms cubic-bezier(0.2, 0.9, 0.25, 1)',
      },
    },
  },
  plugins: [],
};
