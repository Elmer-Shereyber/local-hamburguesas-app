// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it } from 'vitest';
import { incrementCorrelativo } from '../../public/shared/db.js';
import { numeroALetras } from '../../public/shared/utils.js';
import { leer, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

beforeEach(() => {
  reiniciarFirebaseFalso();
  sembrar('configuracion', 'negocio', { correlativoBoleta: 24, correlativoFactura: 7 });
});

describe('HU-02 Emitir comprobante de pago · código real', () => {
  it('CP-HU02-11 | CA12 incrementCorrelativo genera el siguiente número de cada serie', async () => {
    expect(await incrementCorrelativo('Boleta')).toBe(25);
    expect(await incrementCorrelativo('Factura')).toBe(8);
    expect(leer('configuracion', 'negocio')).toMatchObject({ correlativoBoleta: 25, correlativoFactura: 8 });
  });

  it('CP-HU02-12 | CA10 numeroALetras expresa el importe en letras', () => {
    expect(numeroALetras(118)).toBe('CIENTO DIECIOCHO Y 00/100 SOLES');
    expect(numeroALetras(35.5)).toBe('TREINTA Y CINCO Y 50/100 SOLES');
  });
});
