import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // (kept) your custom colors
      colors: {
        paper: '#f8f6f1',   // Light cream color for background
        ink: '#1a1a1a',     // Dark color for text
        accent: '#2563eb',  // Blue for links and buttons
        highlight: '#fef3c7', // Light yellow for highlights
      },
      // ✅ fonts updated to match landing page vibe
      fontFamily: {
        // Body text → clean sans (Inter fallback stack)
        sans: [
          'Inter',
          'system-ui',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'Noto Sans',
          'sans-serif',
        ],
        // Headings / retro UI → mono (JetBrains Mono fallback stack)
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'Liberation Mono',
          'Courier New',
          'monospace',
        ],
        // (optional) keep serif if you still use it anywhere
        serif: ['Times New Roman', 'Times', 'serif'],
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}

export default config
