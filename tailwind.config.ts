import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Rating scale colors from score_maps.json
        rating: {
          aaa: '#0D9488',
          aa: '#16A34A',
          a: '#65A30D',
          bbb: '#CA8A04',
          bb: '#EA580C',
          b: '#DC2626',
          ccc: '#991B1B',
          d: '#450A0A',
        },
      },
    },
  },
  plugins: [],
};

export default config;
