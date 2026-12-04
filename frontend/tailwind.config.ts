import type { Config } from 'tailwindcss';

/**
 * Paleta y tipografía propias de NexoCore.
 * - marca: azul eléctrico de la identidad (botones, enlaces, foco).
 * - voltio: verde lima de acento (destacados y estados positivos).
 * - tinta: textos; papel y borde: fondos y líneas.
 */
const configuracion = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './context/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        marca: {
          50: '#EEF3FF',
          100: '#DDE6FF',
          200: '#BCCDFF',
          300: '#8EA9FF',
          400: '#5D7FFB',
          500: '#3A5CF2',
          600: '#2541D9',
          700: '#1E33AE',
          800: '#1D2E89',
          900: '#1C2B6C',
          950: '#111A41',
        },
        voltio: {
          100: '#F1FBD1',
          200: '#E2F7A3',
          300: '#CDEF68',
          400: '#B6E33A',
          500: '#98C51F',
          600: '#769C15',
          700: '#5A7716',
        },
        tinta: {
          DEFAULT: '#101828',
          suave: '#344054',
          tenue: '#667085',
        },
        papel: '#F5F7FB',
        borde: '#E2E7F0',
        exito: { 50: '#ECFDF3', 600: '#067647', 700: '#05603A' },
        alerta: { 50: '#FFFAEB', 500: '#F79009', 700: '#B54708' },
        peligro: { 50: '#FEF3F2', 500: '#F04438', 600: '#D92D20', 700: '#B42318' },
      },
      fontFamily: {
        titulo: ['var(--fuente-titulo)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--fuente-cuerpo)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        tarjeta: '0 1px 2px rgb(16 24 40 / 0.05), 0 10px 28px -16px rgb(16 24 40 / 0.22)',
        flotante: '0 12px 40px -12px rgb(17 26 65 / 0.35)',
      },
      maxWidth: {
        tienda: '80rem',
      },
    },
  },
} satisfies Config;

export default configuracion;
