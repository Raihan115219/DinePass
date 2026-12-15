/* Tailwind play-CDN config shared by every page.
   The accent ("brand") palette comes from CSS variables so the theme can be
   switched at runtime (see theme.js). Neutrals, money-green and warning colors stay fixed. */
(function () {
  const v = (n) => `rgb(var(--b${n}) / <alpha-value>)`;
  tailwind.config = {
    theme: {
      extend: {
        fontFamily: {
          sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
          mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
        },
        colors: {
          ink: { DEFAULT: '#0F1B2D', 2: '#33415C', 3: '#5B6779', 4: '#8792A5' },
          ground: '#F4F6F8',
          line: '#E4E8EE',
          brand: { 50: v(50), 100: v(100), 200: v(200), 300: v(300), 400: v(400), 500: v(500), 600: v(600), 700: v(700), 800: v(800), 900: v(900) },
          mint: { 50: '#E9F7F1', 100: '#CBEEDF', 400: '#34B585', 500: '#14A06C', 600: '#0E8A5D', 700: '#0B6C49' },
          amber: { 50: '#FFF5E5', 100: '#FDE6BF', 600: '#B45309', 700: '#92400E' },
          rose: { 50: '#FDEEEC', 100: '#F9D3CE', 600: '#C0362C', 700: '#9B2920' },
        },
        boxShadow: {
          card: '0 1px 2px rgba(15,27,45,.05), 0 0 0 1px rgba(15,27,45,.05)',
          lift: '0 18px 40px -18px rgba(15,27,45,.30)',
          sheet: '0 -18px 48px -12px rgba(15,27,45,.28)',
          focus: '0 0 0 4px rgb(var(--b500) / .18)',
        },
      },
    },
  };
})();
