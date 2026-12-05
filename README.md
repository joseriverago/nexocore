# NexoCore · Tienda en línea de componentes de PC

Trabajo Final de Taller de Software IV (USIL). NexoCore vende componentes de PC, laptops y
periféricos en Lima, junto con vendedores verificados, en una sola compra.

| | |
|---|---|
| **Tienda pública** | https://nexocore-eight.vercel.app |
| **API pública** | https://nexocore-api.onrender.com (estado en `/health`) |
| **Repositorio** | https://github.com/joseriverago/nexocore |

La API usa el plan gratuito de Render: si pasa unos 15 minutos sin visitas, se apaga, y la primera página que
se abra después puede tardar cerca de un minuto en cargar.

## Tecnologías

- **Frontend (`frontend/`):** Next.js 16 (App Router) con TypeScript y Tailwind CSS. El carrito vive en
  React Context y se guarda en `localStorage`. Se despliega en Vercel.
- **Backend (`backend/`):** NestJS 11 con TypeORM y PostgreSQL. Un módulo por subsistema (Catálogo, Pedidos,
  Caja, Logística y Cuentas), cada uno con capas Controller, Service, Repository y Entity. Se despliega en Render.
- **Pagos:** tarjeta con Stripe Checkout en modo de prueba, Yape o Plin simulados (el administrador verifica
  el código de operación) y pago contra entrega.
- **Búsqueda de productos:** aproximada, con la extensión `pg_trgm` de PostgreSQL. Compara cada palabra por
  trigramas con el nombre, la categoría, el vendedor, las especificaciones y la descripción, así que tolera
  errores de escritura («logitec» encuentra Logitech) y no importa el orden de las palabras. Muestra los productos
  con al menos 30 % de similitud, del más al menos relevante, y usa un índice GIN.

## Estructura

```
Código/
├── backend/            API NestJS
│   ├── base-datos/     esquema.sql (lo ejecuta la API al iniciar con la base vacía)
│   └── src/            catalogo · pedidos · caja · logistica · cuentas · comun · base-datos
├── frontend/           Tienda y panel en Next.js
│   ├── app/            páginas (tienda, cuenta y panel) y la ruta /api/sesion
│   ├── components/     componentes de interfaz
│   ├── context/        CartProvider (carrito)
│   └── lib/            ApiClient de servidor, sesión, acciones del servidor y validaciones
└── render.yaml         Blueprint de Render (API y PostgreSQL)
```

## Instalación

Requisitos: Node.js 22 (mínimo 20.9), npm y PostgreSQL 14 o superior.

```bash
git clone <URL del repositorio>
cd Código

# API
cd backend
npm ci
cp .env.example .env      # completa los valores (ver la tabla de variables)

# Tienda
cd ../frontend
npm ci
cp .env.example .env.local
```

Crea una base de datos vacía llamada `nexocore` en tu PostgreSQL local y pon su URL en `DATABASE_URL`.
No hace falta correr scripts: al iniciar con la base vacía, la API ejecuta `base-datos/esquema.sql` y carga
los datos de demostración. En cada inicio activa también la extensión `pg_trgm` y crea el índice de la búsqueda
(`pg_trgm` viene con PostgreSQL; si no se puede activar, la búsqueda pide que aparezcan todas las palabras).

## Ejecución local

En dos terminales:

```bash
# Terminal 1: API en http://localhost:4000
cd backend
npm run build
npm start

# Terminal 2: tienda en http://localhost:3000
cd frontend
npm run dev
```

Para probar la tienda tal como queda en producción: `npm run build` y luego `npm start` dentro de `frontend/`.

## Variables de entorno

Las claves nunca van al repositorio: cada entorno las define en su archivo `.env` local o en el panel de
Vercel o Render. Los archivos `.env.example` muestran qué variables existen.

**API (`backend/.env` o Render)**

| Variable | Uso |
|---|---|
| `PORT` | Puerto local de la API (4000). Render lo asigna solo. |
| `DATABASE_URL` | URL de PostgreSQL. En Render, la URL interna de `pg-tienda` (la asigna `render.yaml`). |
| `JWT_SECRET` | Firma de los tokens de sesión. Render la genera sola. |
| `PROXY_SECRETO` | Secreto compartido con el frontend. Debe valer lo mismo en Vercel. |
| `STRIPE_SECRET_KEY` | Clave secreta de Stripe en modo de prueba (`sk_test_…`). |
| `FRONTEND_URL` | URL de la tienda, para volver desde Stripe. |
| `CORS_ORIGIN` | Único origen aceptado por la API (la URL de la tienda). |

**Tienda (`frontend/.env.local` o Vercel)**

| Variable | Uso |
|---|---|
| `API_URL` | URL de la API. Solo la usa el servidor de Next.js; el navegador nunca la llama. |
| `PROXY_SECRETO` | El mismo valor que en la API. |

## Datos de demostración

La API carga estas cuentas, cupones y productos al iniciar con la base vacía. Son solo para la demostración.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@nexocore.pe` | `NexoAdmin2026!` |
| Cliente | `cliente@nexocore.pe` | `Cliente2026!` |
| Vendedor aprobado | `ventas@tecnoandina.pe` | `Vendedor2026!` |
| Vendedor aprobado | `hola@rayogamer.pe` | `Vendedor2026!` |
| Vendedor pendiente | `contacto@warigear.pe` | `Vendedor2026!` |

- **Cupones:** `NEXO10` (10 %), `BIENVENIDA15` (15 %) y `CYBER2025` (vencido, para ver el aviso).
- **Tarjetas de prueba de Stripe:** cualquier fecha futura y cualquier CVC. En modo de prueba, Stripe solo acepta
  sus números de prueba:
  - Pago aprobado: `4242 4242 4242 4242` (Visa) o `5555 5555 5555 4444` (Mastercard).
  - Pago rechazado: `4000 0000 0000 0002` (tarjeta rechazada) o `4000 0000 0000 9995` (fondos insuficientes).
    Stripe muestra el rechazo en su página y deja intentar con otra tarjeta; el pedido queda «Pendiente de pago»
    hasta que se paga con una tarjeta aprobada.
- **Yape o Plin:** cualquier código de 4 a 30 letras o números; el administrador lo aprueba o rechaza en
  _Panel › Pedidos_.

## Despliegue

1. **GitHub:** sube este repositorio (carpetas `backend/` y `frontend/` en la raíz).
2. **Render:** _New › Blueprint_ con este repositorio. `render.yaml` crea la API y la base de datos en la
   red privada. Carga en el panel `PROXY_SECRETO` y `STRIPE_SECRET_KEY`; `FRONTEND_URL` y `CORS_ORIGIN`
   se completan en el paso 4.
3. **Vercel:** importa el repositorio con _Root Directory_ `frontend` y define `API_URL` (la URL pública de
   la API en Render) y `PROXY_SECRETO`.
4. **Render otra vez:** pon la URL de Vercel en `FRONTEND_URL` y `CORS_ORIGIN` y vuelve a desplegar la API.

## Seguridad

- Contraseñas con bcrypt (costo 12). Sesión con JWT de 2 horas en una cookie HttpOnly, Secure y
  SameSite=Strict que solo escribe la ruta `/api/sesion`.
- El ApiClient corre solo en el servidor de Next.js: el navegador nunca ve el token ni la URL de la API.
- La API limita a 5 intentos por minuto el inicio de sesión (ThrottlerGuard), usa Helmet y acepta CORS
  solo desde la tienda.
- La base de datos no acepta conexiones desde Internet: la API la usa por la URL interna de Render.

## Alcance

Se implementan las historias HU-01 a HU-28. **HU-29, HU-30 y HU-31 no se implementan**, como indica el informe.

## Historial de commits

Generado con `git log --reverse --format='%h %s'` antes de este README:

- `b097979` Configura el repositorio y el despliegue del API en Render
- `1505541` Agrega la base común del API: errores, validación y transacciones
- `803e93b` Agrega el módulo Cuentas: registro, sesión y solicitudes de vendedor (HU-17, HU-19, HU-23, HU-24)
- `d3c7497` Agrega el módulo Logística: stock, despachos y seguimiento (HU-15, HU-16, HU-21, HU-22)
- `09b068a` Agrega el módulo Catálogo: búsqueda, filtros y gestión de productos (HU-01 a HU-05, HU-20, HU-25, HU-28)
- `595e755` Agrega el módulo Caja: totales, cupones, pagos y comprobantes (HU-10 a HU-12, HU-14)
- `5607bb1` Agrega el módulo Pedidos: registro, confirmación y ventas por vendedor (HU-09, HU-13, HU-18, HU-21, HU-26, HU-27)
- `8f9fc86` Conecta los módulos y agrega el esquema SQL y los datos de demostración
- `3676d2f` Devuelve también los productos inactivos al consultar por ids (HU-08, HU-21)
- `b980ae2` Ignora la configuración local de herramientas
- `69a9ae2` Configura el frontend en Next.js 16 con Tailwind y encabezados de seguridad
- `c7e09fd` Agrega la base de la interfaz y el cliente de la API solo de servidor
- `92a1e5f` Agrega inicio, catálogo con filtros y detalle de producto (HU-01 a HU-05, HU-28)
- `37bcb7d` Agrega el carrito con Context y localStorage, cupones y totales (HU-06 a HU-08)
- `da7cd2f` Agrega checkout, pagos, confirmación y comprobante (HU-09 a HU-14)
- `a0cd036` Agrega el seguimiento del pedido por número de orden y correo (HU-16)
- `b510da4` Agrega cuentas: sesión, registro, Mis compras y solicitud de vendedor (HU-17 a HU-19, HU-23)
- `29b5dc7` Agrega el panel por rol y la gestión de productos (HU-20, HU-25)
- `795379c` Agrega pedidos, inventario, despachos y vendedores al panel (HU-21, HU-22, HU-24, HU-27)

Autor: José Luis Rivera Gonzales.
