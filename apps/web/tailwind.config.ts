import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ground: '#FBFAF7',
        ink: '#14130F',
        accent: {
          DEFAULT: '#0B6B4F',
          dark: '#08533D',
          hover: '#09563F',
          light: '#E3F2EC',
        },
        'fyser-border': '#E6E2D8',
        'fyser-muted': '#5C584E',
        tint: '#E3F2EC',
        'tint-warm': '#F6EBCB',
        // shadcn compatible mapping:
        background: '#FBFAF7',
        foreground: '#14130F',
        border: '#E6E2D8',
        muted: {
          DEFAULT: '#F4F2EC',
          foreground: '#5C584E',
        },
        primary: {
          DEFAULT: '#0B6B4F',
          foreground: '#FBFAF7',
        },
        secondary: {
          DEFAULT: '#E3F2EC',
          foreground: '#0B6B4F',
        },
      },
      borderRadius: {
        card: '16px',
        pill: '9999px',
        lg: '16px',
        md: '12px',
        sm: '8px',
      },
      fontFamily: {
        heading: ['var(--font-space-grotesk)', 'sans-serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
      },
      minHeight: {
        touch: '44px',
      },
      minWidth: {
        touch: '44px',
      },
    },
  },
  plugins: [],
};

export default config;
