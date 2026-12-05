import { TipoVendedor } from '../cuentas/entity/enums';

/**
 * Datos de demostración (riesgo R8: la demostración en vivo debe funcionar).
 * Las contraseñas de prueba se documentan en el README. La del administrador
 * se puede cambiar con la variable SEMILLA_CLAVE_ADMIN antes del primer arranque.
 */

export const CATEGORIAS = [
  { slug: 'procesadores', nombre: 'Procesadores' },
  { slug: 'tarjetas-graficas', nombre: 'Tarjetas gráficas' },
  { slug: 'placas-madre', nombre: 'Placas madre' },
  { slug: 'memorias-ram', nombre: 'Memorias RAM' },
  { slug: 'almacenamiento', nombre: 'Almacenamiento' },
  { slug: 'fuentes-de-poder', nombre: 'Fuentes de poder' },
  { slug: 'laptops', nombre: 'Laptops' },
  { slug: 'monitores', nombre: 'Monitores' },
  { slug: 'perifericos', nombre: 'Periféricos' },
];

export const CUENTAS = {
  administrador: { correo: 'admin@nexocore.pe', clave: 'NexoAdmin2026!' },
  clientes: [
    {
      correo: 'cliente@nexocore.pe',
      clave: 'Cliente2026!',
      nombres: 'Ana Lucía Torres Quispe',
      documento: '45781236',
      telefono: '987654321',
    },
  ],
  vendedores: [
    {
      clave: 'Vendedor2026!',
      correo: 'ventas@tecnoandina.pe',
      razonSocial: 'TecnoAndina S.A.C.',
      ruc: '20612345671',
      telefono: '991234567',
      tipo: TipoVendedor.PYME,
      aprobado: true,
    },
    {
      clave: 'Vendedor2026!',
      correo: 'hola@rayogamer.pe',
      razonSocial: 'Rayo Gamer',
      ruc: '10456789012',
      telefono: '976543210',
      tipo: TipoVendedor.EMPRENDEDOR,
      aprobado: true,
    },
    {
      clave: 'Vendedor2026!',
      correo: 'contacto@warigear.pe',
      razonSocial: 'Wari Gear E.I.R.L.',
      ruc: '20698765432',
      telefono: '955667788',
      tipo: TipoVendedor.MARCA_EXTERNA,
      aprobado: false,
    },
  ],
};

export const CUPONES = [
  { codigo: 'NEXO10', porcentaje: 10, activo: true, venceEn: '2027-12-31T23:59:59-05:00' },
  { codigo: 'BIENVENIDA15', porcentaje: 15, activo: true, venceEn: '2027-06-30T23:59:59-05:00' },
  { codigo: 'CYBER2025', porcentaje: 20, activo: true, venceEn: '2025-11-30T23:59:59-05:00' },
];

type Especificaciones = Array<[string, string]>;

export interface ProductoSemilla {
  /** Correo del vendedor; null para los productos de la tienda NexoCore. */
  vendedor: string | null;
  categoria: string;
  nombre: string;
  precio: number;
  stock: number;
  destacado?: boolean;
  imagen: string;
  descripcion: string;
  especificaciones: Especificaciones;
}

export const PRODUCTOS: ProductoSemilla[] = [
  {
    vendedor: null,
    categoria: 'procesadores',
    nombre: 'AMD Ryzen 5 7600',
    precio: 799,
    stock: 15,
    destacado: true,
    imagen: '/productos/procesadores-1.webp',
    descripcion:
      'Procesador de 6 núcleos y 12 hilos con arquitectura Zen 4 para el socket AM5. Ideal para armar una PC gamer equilibrada con memoria DDR5.',
    especificaciones: [
      ['Núcleos / hilos', '6 / 12'],
      ['Frecuencia', '3,8 GHz (hasta 5,1 GHz)'],
      ['Socket', 'AM5'],
      ['TDP', '65 W'],
      ['Gráficos integrados', 'AMD Radeon (2 núcleos)'],
    ],
  },
  {
    vendedor: null,
    categoria: 'procesadores',
    nombre: 'Intel Core i5-14400F',
    precio: 739,
    stock: 12,
    imagen: '/productos/procesadores-2.webp',
    descripcion:
      'Procesador de 10 núcleos (6 de rendimiento y 4 de eficiencia) para el socket LGA1700. Requiere tarjeta gráfica dedicada.',
    especificaciones: [
      ['Núcleos / hilos', '10 / 16'],
      ['Frecuencia máxima', '4,7 GHz'],
      ['Socket', 'LGA1700'],
      ['Potencia base', '65 W'],
      ['Gráficos integrados', 'No incluye'],
    ],
  },
  {
    vendedor: null,
    categoria: 'procesadores',
    nombre: 'AMD Ryzen 7 7800X3D',
    precio: 1649,
    stock: 6,
    destacado: true,
    imagen: '/productos/procesadores-3.webp',
    descripcion:
      'El procesador preferido para jugar: 8 núcleos con tecnología 3D V-Cache y 96 MB de caché L3 para más cuadros por segundo.',
    especificaciones: [
      ['Núcleos / hilos', '8 / 16'],
      ['Frecuencia', '4,2 GHz (hasta 5,0 GHz)'],
      ['Caché L3', '96 MB'],
      ['Socket', 'AM5'],
      ['TDP', '120 W'],
    ],
  },
  {
    vendedor: null,
    categoria: 'tarjetas-graficas',
    nombre: 'MSI GeForce RTX 4060 Ventus 2X 8 GB',
    precio: 1299,
    stock: 8,
    destacado: true,
    imagen: '/productos/tarjetas-graficas-1.webp',
    descripcion:
      'Tarjeta gráfica con DLSS 3 y trazado de rayos para jugar en 1080p con todo al máximo. Diseño compacto de dos ventiladores.',
    especificaciones: [
      ['Memoria', '8 GB GDDR6'],
      ['Interfaz', 'PCI Express 4.0 x8'],
      ['Salidas', '3 × DisplayPort 1.4a, 1 × HDMI 2.1'],
      ['Fuente recomendada', '550 W'],
      ['Longitud', '199 mm'],
    ],
  },
  {
    vendedor: null,
    categoria: 'tarjetas-graficas',
    nombre: 'Sapphire Pulse Radeon RX 7700 XT 12 GB',
    precio: 1899,
    stock: 4,
    imagen: '/productos/tarjetas-graficas-2.webp',
    descripcion: 'Rendimiento sólido en 1440p con 12 GB de memoria y arquitectura RDNA 3.',
    especificaciones: [
      ['Memoria', '12 GB GDDR6'],
      ['Interfaz', 'PCI Express 4.0 x16'],
      ['Salidas', '2 × DisplayPort 2.1, 2 × HDMI 2.1'],
      ['Fuente recomendada', '700 W'],
    ],
  },
  {
    vendedor: null,
    categoria: 'tarjetas-graficas',
    nombre: 'ASUS Dual GeForce RTX 4070 Super 12 GB',
    precio: 2899,
    stock: 3,
    destacado: true,
    imagen: '/productos/tarjetas-graficas-3.webp',
    descripcion:
      'Para jugar en 1440p a altas tasas de refresco y crear contenido con NVIDIA Studio. Ventiladores Axial-tech y modo silencioso.',
    especificaciones: [
      ['Memoria', '12 GB GDDR6X'],
      ['Interfaz', 'PCI Express 4.0 x16'],
      ['Salidas', '3 × DisplayPort 1.4a, 1 × HDMI 2.1'],
      ['Fuente recomendada', '750 W'],
    ],
  },
  {
    vendedor: null,
    categoria: 'placas-madre',
    nombre: 'ASUS TUF Gaming B650-PLUS WiFi',
    precio: 899,
    stock: 7,
    imagen: '/productos/placas-madre-1.webp',
    descripcion: 'Placa madre ATX para procesadores AMD Ryzen 7000 y 9000, con Wi-Fi 6 y dos ranuras M.2.',
    especificaciones: [
      ['Socket', 'AM5'],
      ['Formato', 'ATX'],
      ['Memoria', '4 × DDR5, hasta 192 GB'],
      ['Almacenamiento', '2 × M.2 PCIe 4.0'],
      ['Red', 'Wi-Fi 6 y LAN 2,5 Gb'],
    ],
  },
  {
    vendedor: null,
    categoria: 'placas-madre',
    nombre: 'MSI PRO B760M-A WiFi DDR4',
    precio: 649,
    stock: 9,
    imagen: '/productos/placas-madre-2.webp',
    descripcion: 'Placa micro-ATX para Intel de 12.ª a 14.ª generación con memoria DDR4 y Wi-Fi 6E.',
    especificaciones: [
      ['Socket', 'LGA1700'],
      ['Formato', 'Micro-ATX'],
      ['Memoria', '4 × DDR4, hasta 128 GB'],
      ['Red', 'Wi-Fi 6E y LAN 2,5 Gb'],
    ],
  },
  {
    vendedor: null,
    categoria: 'memorias-ram',
    nombre: 'Kingston Fury Beast 32 GB (2 × 16 GB) DDR5 6000',
    precio: 429,
    stock: 20,
    imagen: '/productos/memorias-ram-1.webp',
    descripcion: 'Kit de doble canal con perfiles AMD EXPO e Intel XMP 3.0 para activar los 6000 MT/s con un clic.',
    especificaciones: [
      ['Capacidad', '32 GB (2 × 16 GB)'],
      ['Tipo', 'DDR5'],
      ['Velocidad', '6000 MT/s'],
      ['Latencia', 'CL36'],
    ],
  },
  {
    vendedor: null,
    categoria: 'memorias-ram',
    nombre: 'Corsair Vengeance LPX 16 GB (2 × 8 GB) DDR4 3200',
    precio: 189,
    stock: 2,
    imagen: '/productos/memorias-ram-2.webp',
    descripcion: 'Memoria DDR4 de perfil bajo, compatible con la mayoría de disipadores.',
    especificaciones: [
      ['Capacidad', '16 GB (2 × 8 GB)'],
      ['Tipo', 'DDR4'],
      ['Velocidad', '3200 MT/s'],
      ['Latencia', 'CL16'],
    ],
  },
  {
    vendedor: null,
    categoria: 'almacenamiento',
    nombre: 'Samsung 990 EVO 1 TB NVMe',
    precio: 389,
    stock: 25,
    destacado: true,
    imagen: '/productos/almacenamiento-1.webp',
    descripcion: 'Unidad sólida M.2 con lectura de hasta 5000 MB/s, compatible con PCIe 4.0 x4 y 5.0 x2.',
    especificaciones: [
      ['Capacidad', '1 TB'],
      ['Formato', 'M.2 2280'],
      ['Lectura / escritura', '5000 / 4200 MB/s'],
      ['Garantía', '5 años'],
    ],
  },
  {
    vendedor: null,
    categoria: 'almacenamiento',
    nombre: 'Kingston NV2 2 TB NVMe',
    precio: 479,
    stock: 0,
    imagen: '/productos/almacenamiento-2.webp',
    descripcion: 'Unidad sólida M.2 PCIe 4.0 de gran capacidad para juegos y archivos.',
    especificaciones: [
      ['Capacidad', '2 TB'],
      ['Formato', 'M.2 2280'],
      ['Lectura / escritura', '3500 / 2800 MB/s'],
    ],
  },
  {
    vendedor: null,
    categoria: 'fuentes-de-poder',
    nombre: 'Corsair RM750e 750 W 80 Plus Gold',
    precio: 449,
    stock: 10,
    imagen: '/productos/fuentes-de-poder-1.webp',
    descripcion: 'Fuente modular con certificación 80 Plus Gold, ventilador silencioso y conector 12V-2x6.',
    especificaciones: [
      ['Potencia', '750 W'],
      ['Certificación', '80 Plus Gold'],
      ['Modularidad', 'Totalmente modular'],
      ['Garantía', '7 años'],
    ],
  },
  {
    vendedor: null,
    categoria: 'laptops',
    nombre: 'Lenovo LOQ 15 Ryzen 7 RTX 4060',
    precio: 4999,
    stock: 5,
    destacado: true,
    imagen: '/productos/laptops-1.webp',
    descripcion: 'Laptop gamer con pantalla de 15,6" a 144 Hz, Ryzen 7 7435HS, 16 GB de RAM y RTX 4060 de 8 GB.',
    especificaciones: [
      ['Procesador', 'AMD Ryzen 7 7435HS'],
      ['Gráficos', 'NVIDIA GeForce RTX 4060 8 GB'],
      ['Memoria', '16 GB DDR5'],
      ['Almacenamiento', '512 GB SSD'],
      ['Pantalla', '15,6" FHD 144 Hz'],
    ],
  },
  {
    vendedor: null,
    categoria: 'laptops',
    nombre: 'ASUS Vivobook 15 Core i5 16 GB',
    precio: 2599,
    stock: 6,
    imagen: '/productos/laptops-2.webp',
    descripcion: 'Laptop liviana para estudio y trabajo, con Core i5 de 13.ª generación y pantalla Full HD.',
    especificaciones: [
      ['Procesador', 'Intel Core i5-1335U'],
      ['Memoria', '16 GB'],
      ['Almacenamiento', '512 GB SSD'],
      ['Pantalla', '15,6" FHD'],
      ['Peso', '1,7 kg'],
    ],
  },
  {
    vendedor: 'ventas@tecnoandina.pe',
    categoria: 'monitores',
    nombre: 'LG UltraGear 27" QHD 180 Hz',
    precio: 1199,
    stock: 7,
    imagen: '/productos/monitores-1.webp',
    descripcion: 'Monitor IPS de 27" con resolución 2560 × 1440, 180 Hz y 1 ms de respuesta.',
    especificaciones: [
      ['Tamaño', '27"'],
      ['Resolución', '2560 × 1440'],
      ['Frecuencia', '180 Hz'],
      ['Panel', 'IPS'],
    ],
  },
  {
    vendedor: 'ventas@tecnoandina.pe',
    categoria: 'perifericos',
    nombre: 'Logitech G502 X Lightspeed',
    precio: 499,
    stock: 10,
    imagen: '/productos/perifericos-1.webp',
    descripcion: 'Mouse inalámbrico para juegos con sensor HERO 25K y switches híbridos.',
    especificaciones: [
      ['Conexión', 'Inalámbrica Lightspeed'],
      ['Sensor', 'HERO 25K'],
      ['Batería', 'Hasta 130 horas'],
    ],
  },
  {
    vendedor: 'ventas@tecnoandina.pe',
    categoria: 'perifericos',
    nombre: 'Teclado mecánico Redragon Kumara K552 RGB',
    precio: 169,
    stock: 18,
    imagen: '/productos/perifericos-2.webp',
    descripcion: 'Teclado mecánico compacto sin teclado numérico, con switches rojos e iluminación RGB.',
    especificaciones: [
      ['Formato', 'TKL (87 teclas)'],
      ['Switches', 'Outemu Red'],
      ['Distribución', 'Español latinoamericano'],
    ],
  },
  {
    vendedor: 'ventas@tecnoandina.pe',
    categoria: 'almacenamiento',
    nombre: 'Seagate BarraCuda 2 TB HDD',
    precio: 259,
    stock: 11,
    imagen: '/productos/almacenamiento-3.webp',
    descripcion: 'Disco duro de 3,5" para guardar juegos, fotos y respaldos.',
    especificaciones: [
      ['Capacidad', '2 TB'],
      ['Velocidad', '7200 RPM'],
      ['Interfaz', 'SATA 6 Gb/s'],
    ],
  },
  {
    vendedor: 'hola@rayogamer.pe',
    categoria: 'perifericos',
    nombre: 'Audífonos HyperX Cloud III',
    precio: 389,
    stock: 9,
    imagen: '/productos/perifericos-3.webp',
    descripcion: 'Audífonos con micrófono desmontable, drivers de 53 mm y almohadillas de espuma viscoelástica.',
    especificaciones: [
      ['Conexión', 'USB-C, USB-A y 3,5 mm'],
      ['Drivers', '53 mm'],
      ['Micrófono', 'Desmontable con cancelación de ruido'],
    ],
  },
  {
    vendedor: 'hola@rayogamer.pe',
    categoria: 'perifericos',
    nombre: 'Mousepad XXL Rayo Gamer edición Lima',
    precio: 79,
    stock: 30,
    imagen: '/productos/perifericos-4.webp',
    descripcion: 'Mousepad de tela de 90 × 40 cm con base antideslizante y bordes cosidos. Diseño propio hecho en Lima.',
    especificaciones: [
      ['Medidas', '90 × 40 cm'],
      ['Grosor', '4 mm'],
      ['Material', 'Tela de microfibra y caucho'],
    ],
  },
  {
    vendedor: 'hola@rayogamer.pe',
    categoria: 'monitores',
    nombre: 'Samsung Odyssey G5 32" curvo QHD',
    precio: 1349,
    stock: 3,
    imagen: '/productos/monitores-2.webp',
    descripcion: 'Monitor curvo 1000R de 32" con 165 Hz y HDR10 para una experiencia inmersiva.',
    especificaciones: [
      ['Tamaño', '32"'],
      ['Resolución', '2560 × 1440'],
      ['Frecuencia', '165 Hz'],
      ['Curvatura', '1000R'],
    ],
  },
];
