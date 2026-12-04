import { Injectable, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { ServicioNoDisponibleError } from '../../comun/errores';
import { EstadoPago } from '../entity/enums';
import { EstadoSesionPago, IPasarelaPago, SesionPago } from './pasarela-pago.interface';

/**
 * Stripe Checkout en modo de prueba, sin webhooks: el pedido se confirma
 * consultando la sesión con checkout.sessions.retrieve() cuando el cliente
 * vuelve a /pedido/[numero].
 */
@Injectable()
export class StripePasarela implements IPasarelaPago {
  private readonly logger = new Logger('StripePasarela');
  private readonly stripe: Stripe | null;

  constructor() {
    const clave = process.env.STRIPE_SECRET_KEY;
    if (clave && !clave.startsWith('sk_test_')) {
      this.logger.warn('STRIPE_SECRET_KEY no es una clave de prueba (sk_test_). La tienda solo debe usar el modo de prueba.');
    }
    this.stripe = clave ? new Stripe(clave) : null;
  }

  async crearSesion(monto: number, referencia: string): Promise<SesionPago> {
    const stripe = this.cliente();
    const frontend = (process.env.FRONTEND_URL ?? 'http://localhost:3000').replace(/\/$/, '');
    const sesion = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: 'es-419',
      client_reference_id: referencia,
      metadata: { numeroPedido: referencia },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'pen',
            unit_amount: Math.round(monto * 100),
            product_data: { name: `Pedido ${referencia} · NexoCore` },
          },
        },
      ],
      success_url: `${frontend}/pedido/${referencia}?pago=exito`,
      cancel_url: `${frontend}/pedido/${referencia}?pago=cancelado`,
    });
    if (!sesion.url) {
      throw new ServicioNoDisponibleError('Stripe no devolvió la página de pago');
    }
    return { id: sesion.id, url: sesion.url };
  }

  async consultarEstado(sesionId: string): Promise<EstadoSesionPago> {
    const sesion = await this.cliente().checkout.sessions.retrieve(sesionId);
    if (sesion.payment_status === 'paid' || sesion.payment_status === 'no_payment_required') {
      return { estado: EstadoPago.PAGADO };
    }
    if (sesion.status === 'expired') {
      return { estado: EstadoPago.RECHAZADO };
    }
    return { estado: EstadoPago.PENDIENTE, url: sesion.status === 'open' ? sesion.url : null };
  }

  private cliente(): Stripe {
    if (!this.stripe) {
      throw new ServicioNoDisponibleError(
        'El pago con tarjeta no está disponible en este momento. Elige Yape, Plin o contra entrega.',
      );
    }
    return this.stripe;
  }
}
