import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { NextConfig } from 'next';

const configuracion: NextConfig = {
  poweredByHeader: false,
  // Las bases existentes y los carritos guardados pueden conservar las rutas de las ilustraciones.
  async redirects() {
    return readdirSync(join(process.cwd(), 'public', 'productos'))
      .filter((archivo) => archivo.endsWith('.webp'))
      .map((archivo) => ({
        source: '/productos/' + archivo.replace(/\.webp$/, '.svg'),
        destination: '/productos/' + archivo,
        permanent: true,
      }));
  },
  async headers() {
    return [
      {
        source: '/:ruta*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default configuracion;
