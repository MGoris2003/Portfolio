/** @type {import('tailwindcss').Config} */
// Design tokens, "Light Swiss": paper surfaces, ink type, one cobalt accent.
// Spacing uses Tailwind's 4px scale; stick to 1,2,4,6,8,12,16,24 (4–96px).
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Schibsted Grotesk', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Schibsted Grotesk', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.5' }],
        sm: ['0.875rem', { lineHeight: '1.55' }],
        base: ['1.0625rem', { lineHeight: '1.55' }], // 17px body
        lg: ['1.125rem', { lineHeight: '1.55' }],
        xl: ['1.25rem', { lineHeight: '1.4' }],
        '2xl': ['1.5625rem', { lineHeight: '1.25', letterSpacing: '-0.015em' }],
        '3xl': ['1.9375rem', { lineHeight: '1.15', letterSpacing: '-0.025em' }],
        lead: ['clamp(1.75rem, 3.4vw, 3rem)', { lineHeight: '1.12', letterSpacing: '-0.03em' }],
        title: ['clamp(2.5rem, 7vw, 6rem)', { lineHeight: '0.95', letterSpacing: '-0.045em' }],
        figure: ['clamp(3rem, 7vw, 6rem)', { lineHeight: '0.9', letterSpacing: '-0.05em' }],
        display: ['clamp(4rem, 17vw, 15rem)', { lineHeight: '0.84', letterSpacing: '-0.055em' }],
      },
      colors: {
        // Warm paper (oklch h85) + near-neutral ink + one cobalt accent. Ratios on paper-100.
        paper: {
          50: '#FBF9F4', // raised surface
          100: '#F4F1EA', // page
          200: '#E8E3D8', // media placeholder, hover tint
        },
        ink: {
          950: '#111111', // headings, rules, primary button (16.7:1)
          700: '#3A3833', // body (10.4:1)
          500: '#615D55', // muted text and labels (5.1:1 even on paper-200)
          300: '#B9B4A8', // decorative hairlines only, never text
        },
        cobalt: {
          600: '#2B4BFF', // the accent: links, active, figures, focus (5.2:1)
          700: '#1F36CC', // accent hover
        },
        ok: '#157F3B',
        err: '#B42318',
      },
      borderRadius: {
        DEFAULT: '0px',
      },
      letterSpacing: {
        label: '0.14em', // mono uppercase labels
      },
      maxWidth: {
        prose: '62ch',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
