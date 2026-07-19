/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],
  darkMode: ['class', ':root[data-theme="dark"]'],
  theme: {
    extend: {
      // Class names kept stable; values point at the "Fabric Atelier" tokens
      // (src/styles/tokens.css) so light/dark switch without recompiling.
      colors: {
        bg: 'rgb(var(--c-paper) / <alpha-value>)',
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        accent: 'rgb(var(--c-accent) / <alpha-value>)',
        'accent-strong': 'rgb(var(--c-accent-strong) / <alpha-value>)',
        ochre: 'rgb(var(--c-ochre) / <alpha-value>)',
        sand: 'rgb(var(--c-ochre) / <alpha-value>)',
        deep: 'rgb(var(--c-deep) / <alpha-value>)',
        sky: 'rgb(var(--c-sky) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: { xl: '0.9rem', '2xl': '1.4rem', '3xl': '2rem' },
      boxShadow: {
        soft: '0 1px 2px rgb(20 17 12 / 0.05), 0 10px 30px -18px rgb(20 17 12 / 0.25)',
        lift: '0 2px 6px rgb(20 17 12 / 0.06), 0 30px 60px -28px rgb(20 17 12 / 0.35)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.19, 1, 0.22, 1)',
      },
      maxWidth: { site: 'var(--maxw)' },
    },
  },
  plugins: [],
};
