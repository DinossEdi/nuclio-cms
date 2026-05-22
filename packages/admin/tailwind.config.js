/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        'nucleo-core': '#09090B',
        'nucleo-accent': '#3B82F6',
        'nucleo-accent-hover': '#2563EB',
        'nucleo-warning': '#F59E0B',
        'nucleo-danger': '#EF4444',
        'nucleo-success': '#10B981',
        neutral: {
          0: '#FFFFFF',
          50: '#FAFAFA',
          100: '#F4F4F5',
          200: '#E4E4E7',
          300: '#D4D4D8',
          400: '#A1A1AA',
          500: '#71717A',
          600: '#52525B',
          700: '#3F3F46',
          800: '#27272A',
          900: '#18181B',
          950: '#09090B',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Inter', '-apple-system', 'sans-serif'],
        body: ['var(--font-body)', 'Inter', '-apple-system', 'sans-serif'],
        code: ['var(--font-code)', 'JetBrains Mono', 'Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
}
