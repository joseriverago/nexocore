import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { CartProvider } from '@/context/CartProvider';
import './globals.css';

const fuenteTitulo = Space_Grotesk({
  subsets: ['latin'],
  variable: '--fuente-titulo',
  display: 'swap',
});

const fuenteCuerpo = Inter({
  subsets: ['latin'],
  variable: '--fuente-cuerpo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'NexoCore | Componentes de PC, laptops y periféricos',
    template: '%s | NexoCore',
  },
  description:
    'Tienda virtual de tecnología en Lima: procesadores, tarjetas gráficas, memorias, laptops, monitores y periféricos. Paga con tarjeta, Yape, Plin o contra entrega.',
  applicationName: 'NexoCore',
  icons: { icon: '/marca/icono.png' },
};

export const viewport: Viewport = {
  themeColor: '#143BD4',
};

/** RootLayout: Navbar, Footer y CartProvider compartidos por todas las páginas. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" className={`${fuenteTitulo.variable} ${fuenteCuerpo.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#contenido"
          className="sr-only z-50 rounded-lg bg-marca-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Saltar al contenido
        </a>
        <CartProvider>
          <Navbar />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
