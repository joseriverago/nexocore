import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

/** Cifra las contraseñas con bcrypt de costo 12. */
@Injectable()
export class ServicioCifrado {
  private readonly costo = 12;

  generarHash(clave: string): Promise<string> {
    return bcrypt.hash(clave, this.costo);
  }

  compararHash(clave: string, hash: string): Promise<boolean> {
    return bcrypt.compare(clave, hash);
  }
}
