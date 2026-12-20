import type { Config } from 'tailwindcss';

// As cores vêm dos tokens CSS de src/styles/index.css. Cada área (Coliseu, Ludus,
// Arcade) troca os tokens pelo atributo data-area, sem duplicar classes.
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        line: token('line'),
        fg: token('fg'),
        muted: token('muted'),
        accent: token('accent'),
        'accent-2': token('accent-2'),
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        arcade: ['"Chakra Petch"', 'system-ui', 'sans-serif'],
        // a fonte de pixel: Silkscreen ampliada (src/styles/index.css); a Silkscreen do Google fica de reserva
        pixel: ['"Pixel Coliseu"', 'Silkscreen', '"Courier New"', 'monospace'],
        // O TEXTO CORRIDO TAMBÉM É PIXEL (20/12/2026, o Igor: "título em pixel e descrição em Inter parece site com
        // tema pixel, não jogo"): a Pixelify Sans (a letra de Roma), que lê bem em frase longa; a Inter fica de reserva.
        sans: ['"Pixelify Sans"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        'fade-up': 'fade-up 360ms cubic-bezier(.2,.7,.2,1) both',
      },
    },
  },
  plugins: [],
} satisfies Config;
