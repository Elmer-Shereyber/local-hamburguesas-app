// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it } from 'vitest';
import { getDevolucionesRango, getPedidosRango } from '../../public/shared/db.js';
import { marcaTiempo, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

beforeEach(() => reiniciarFirebaseFalso());

describe('HU-12 Consultar ganancias e incidencias · código real', () => {
  it('CP-HU12-05 | CA01 getPedidosRango incluye los días límite y excluye los de fuera del rango', async () => {
    sembrar('pedidos', 'antes', { fechaRegistro: marcaTiempo('2026-10-31T23:59:00') });
    sembrar('pedidos', 'inicio', { fechaRegistro: marcaTiempo('2026-11-01T00:00:00') });
    sembrar('pedidos', 'fin', { fechaRegistro: marcaTiempo('2026-11-30T23:59:00') });
    sembrar('pedidos', 'despues', { fechaRegistro: marcaTiempo('2026-12-01T00:00:00') });
    const ids = (await getPedidosRango('2026-11-01', '2026-11-30')).map((p) => p.id).sort();
    expect(ids).toEqual(['fin', 'inicio']);
  });

  it('CP-HU12-06 | CA07 una devolución pagada dentro del rango se incluye aunque se haya solicitado antes', async () => {
    sembrar('devoluciones', 'pagada-en-nov', { estado: 'Procesada', fechaSolicitud: marcaTiempo('2026-10-20T10:00:00'), fechaProcesado: marcaTiempo('2026-11-05T10:00:00') });
    sembrar('devoluciones', 'toda-en-oct', { estado: 'Procesada', fechaSolicitud: marcaTiempo('2026-10-20T10:00:00'), fechaProcesado: marcaTiempo('2026-10-25T10:00:00') });
    const ids = (await getDevolucionesRango('2026-11-01', '2026-11-30')).map((d) => d.id);
    expect(ids).toEqual(['pagada-en-nov']);
  });
});
