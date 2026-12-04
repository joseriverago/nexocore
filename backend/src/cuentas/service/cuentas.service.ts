import { Inject, Injectable } from '@nestjs/common';
import { ConflictoError, CredencialesInvalidasError, NoEncontradoError } from '../../comun/errores';
import { Cliente } from '../entity/cliente.entity';
import { EstadoVendedor } from '../entity/enums';
import { Vendedor } from '../entity/vendedor.entity';
import { IUSUARIO_REPOSITORY, IUsuarioRepository } from '../repository/usuario.repository';
import { DatosCliente, DatosVendedor, ICuentas, Sesion, UsuarioAutenticado } from './cuentas.interface';
import { ServicioCifrado } from './servicio-cifrado';
import { ServicioToken } from './servicio-token';

@Injectable()
export class CuentasService implements ICuentas {
  // Hash de una contraseña cualquiera: se compara cuando el correo no existe, para
  // que la respuesta tarde lo mismo y no revele qué correos están registrados.
  private hashFicticio?: Promise<string>;

  constructor(
    @Inject(IUSUARIO_REPOSITORY) private readonly usuarios: IUsuarioRepository,
    private readonly cifrado: ServicioCifrado,
    private readonly tokens: ServicioToken,
  ) {}

  async iniciarSesion(correo: string, clave: string): Promise<Sesion> {
    const usuario = await this.usuarios.porCorreo(correo);
    this.hashFicticio ??= this.cifrado.generarHash('clave-ficticia-de-nexocore');
    const hash = usuario?.claveCifrada ?? (await this.hashFicticio);
    const claveCorrecta = await this.cifrado.compararHash(clave, hash);
    if (!usuario || !claveCorrecta) {
      throw new CredencialesInvalidasError('Correo o contraseña incorrectos');
    }
    if (!usuario.puedeIngresar()) {
      if (usuario instanceof Vendedor && usuario.estado === EstadoVendedor.PENDIENTE) {
        throw new CredencialesInvalidasError(
          'Tu solicitud de vendedor todavía está pendiente de aprobación. Te avisaremos cuando la revisemos.',
          { motivo: 'PENDIENTE' },
        );
      }
      throw new CredencialesInvalidasError('Tu cuenta no está habilitada para ingresar al panel', {
        motivo: 'NO_HABILITADA',
      });
    }
    const token = await this.tokens.firmar(usuario);
    return {
      token,
      usuario: { id: usuario.id, correo: usuario.correo, rol: usuario.rol(), nombre: usuario.nombreVisible() },
    };
  }

  async validarToken(token: string): Promise<UsuarioAutenticado> {
    const datos = await this.tokens.verificar(token);
    // Se vuelve a consultar la cuenta para que un vendedor rechazado pierda el acceso.
    const usuario = await this.usuarios.porId(datos.id);
    if (!usuario || !usuario.puedeIngresar()) {
      throw new CredencialesInvalidasError('La sesión ya no es válida');
    }
    return { ...datos, rol: usuario.rol(), nombre: usuario.nombreVisible() };
  }

  async registrarCliente(datos: DatosCliente): Promise<Cliente> {
    await this.verificarCorreoLibre(datos.correo);
    const cliente = new Cliente();
    cliente.correo = datos.correo.trim().toLowerCase();
    cliente.claveCifrada = await this.cifrado.generarHash(datos.clave);
    cliente.nombres = datos.nombres.trim();
    cliente.documento = datos.documento;
    cliente.telefono = datos.telefono;
    return this.usuarios.guardar(cliente);
  }

  async obtenerCliente(id: string): Promise<Cliente> {
    const usuario = await this.usuarios.porId(id);
    if (!(usuario instanceof Cliente)) {
      throw new NoEncontradoError('Cliente no encontrado');
    }
    return usuario;
  }

  async solicitarCuentaVendedor(datos: DatosVendedor): Promise<Vendedor> {
    await this.verificarCorreoLibre(datos.correo);
    const vendedor = new Vendedor();
    vendedor.correo = datos.correo.trim().toLowerCase();
    vendedor.claveCifrada = await this.cifrado.generarHash(datos.clave);
    vendedor.tipo = datos.tipo;
    vendedor.razonSocial = datos.razonSocial.trim();
    vendedor.ruc = datos.ruc;
    vendedor.telefono = datos.telefono;
    vendedor.estado = EstadoVendedor.PENDIENTE;
    return this.usuarios.guardar(vendedor);
  }

  listarSolicitudes(): Promise<Vendedor[]> {
    return this.usuarios.vendedoresPendientes();
  }

  async aprobarVendedor(id: string): Promise<Vendedor> {
    const vendedor = await this.buscarVendedor(id);
    vendedor.aprobar();
    return this.usuarios.guardar(vendedor);
  }

  async rechazarVendedor(id: string): Promise<Vendedor> {
    const vendedor = await this.buscarVendedor(id);
    vendedor.rechazar();
    return this.usuarios.guardar(vendedor);
  }

  async obtenerVendedor(id: string): Promise<Vendedor | null> {
    const usuario = await this.usuarios.porId(id);
    return usuario instanceof Vendedor ? usuario : null;
  }

  private async buscarVendedor(id: string): Promise<Vendedor> {
    const vendedor = await this.obtenerVendedor(id);
    if (!vendedor) {
      throw new NoEncontradoError('Solicitud de vendedor no encontrada');
    }
    return vendedor;
  }

  private async verificarCorreoLibre(correo: string): Promise<void> {
    if (await this.usuarios.porCorreo(correo)) {
      throw new ConflictoError('Este correo ya está registrado', { errores: { correo: 'Este correo ya está registrado' } });
    }
  }
}
