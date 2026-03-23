/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0B0F19',
        card: '#121826',
        accent: '#00F5A0',
        secondary: '#1E293B',
        ink: '#E2E8F0',
        muted: '#94A3B8',
      },
      fontFamily: {
        display: ['Space Grotesk', 'ui-sans-serif', 'system-ui'],
        body: ['Manrope', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.04), 0 20px 80px rgba(0, 245, 160, 0.08)',
      },
      backgroundImage: {
        aurora:
          'radial-gradient(circle at top left, rgba(0,245,160,0.16), transparent 30%), radial-gradient(circle at top right, rgba(59,130,246,0.12), transparent 22%), linear-gradient(180deg, #0B0F19 0%, #0F172A 100%)',
      },
    },
  },
  plugins: [],
};