/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./public/**/*.{html,js}"
  ],
  theme: {
    extend: {
      fontFamily: {
        urbanist: ['var(--font-urbanist)', 'sans-serif'],
        lexend: ['var(--font-lexend)', 'sans-serif'],
        display: ['var(--font-display)'],
        sans: ['var(--font-sans)'],
      },
      colors: {
        brand: {
          magenta: '#D52A63',
          'magenta-hover': '#b81f52',
          'magenta-light': 'rgba(213, 42, 99, 0.08)',
          cyan: '#2ab9d5',
          'cyan-hover': '#219cb5',
          'cyan-light': 'rgba(42, 185, 213, 0.08)',
        },
        neutral: {
          900: '#111827',
          800: '#1f2937',
          700: '#333333',
          600: '#4b5563',
          500: '#6b7280',
          400: '#9ca3af',
          300: '#d1d5db',
          200: '#e5e7eb',
          100: '#f3f4f6',
          50: '#fafafa',
        }
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.25' }],
        sm: ['0.875rem', { lineHeight: '1.25' }],
        base: ['1rem', { lineHeight: '1.5' }],
        lg: ['1.125rem', { lineHeight: '1.5' }],
        xl: ['1.25rem', { lineHeight: '1.5' }],
        '2xl': ['1.5rem', { lineHeight: '1.375' }],
        '3xl': ['1.875rem', { lineHeight: '1.25' }],
        '4xl': ['2.25rem', { lineHeight: '1.25' }],
        '5xl': ['3rem', { lineHeight: '1.05' }],
      },
      fontWeight: {
        400: '400',
        500: '500',
        600: '600',
        700: '700',
        800: '800',
      },
      letterSpacing: {
        tight: '-0.025em',
        wide: '0.025em',
        wider: '0.05em',
        widest: '0.1em',
      },
      lineHeight: {
        tight: '1.25',
        snug: '1.375',
        relaxed: '1.625',
      },
      borderRadius: {
        sm: '0.375rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.5rem',
        full: '9999px',
      },
      maxWidth: {
        xs: '20rem',
        sm: '24rem',
        xl: '36rem',
        '2xl': '42rem',
        '3xl': '48rem',
        '5xl': '64rem',
        '6xl': '72rem',
        '7xl': '80rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(17, 24, 39, 0.04), 0 1px 3px rgba(17, 24, 39, 0.06)',
        subtle: '0 4px 12px rgba(17, 24, 39, 0.03), 0 1px 3px rgba(17, 24, 39, 0.05)',
        'card-hover': '0 12px 28px -5px rgba(213, 42, 99, 0.12), 0 6px 12px -3px rgba(17, 24, 39, 0.04)',
      }
    }
  },
  plugins: [],
}
