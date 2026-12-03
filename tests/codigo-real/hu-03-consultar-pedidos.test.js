// Pruebas unitarias sobre el código real de la aplicación publicada.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { confirmarEntregaPedido, onPedidosDelDia } from '../../public/shared/db.js';
import { calculateOrderState } from '../../public/shared/utils.js';
import { leer, marcaTiempo, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

beforeEach(() => reiniciarFirebaseFalso());
afterEach(() => vi.useRealTimers());

describe('HU-03 Consultar pedidos · código real', () => {
  it('CP-HU03-11 | CA05 calculateOrderState calcula el estado general', () => {
    expect(calculateOrderState([{ estado: 'Pendiente' }, { estado: 'Pendiente' }])).toBe('Pendiente');
    expect(calculateOrderState([{ estado: 'En preparación' }, { estado: 'Pendiente' }])).toBe('En preparación');
    expect(calculateOrderState([{ estado: 'Listo' }, { estado: 'Pendiente' }])).toBe('En preparación');
    expect(calculateOrderState([{ estado: 'Listo' }, { estado: 'Listo' }])).toBe('Listo');
  });

  it('CP-HU03-12 | CA03 onPedidosDelDia entrega solo los pedidos del día actual', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-27T12:00:00'));
    sembrar('pedidos', 'hoy', { fechaRegistro: marcaTiempo('2026-11-27T08:00:00') });
    sembrar('pedidos', 'ayer', { fechaRegistro: marcaTiempo('2026-11-26T23:00:00') });
    let recibidos = [];
    onPedidosDelDia((pedidos) => { recibidos = pedidos; });
    expect(recibidos.map((p) => p.id)).toEqual(['hoy']);
  });

  it('CP-HU03-13 | CA08 confirmarEntregaPedido cambia el pedido a Entregado', async () => {
    sembrar('pedidos', 'p1', { estadoGeneral: 'Listo' });
    await confirmarEntregaPedido('p1');
    expect(leer('pedidos', 'p1').estadoGeneral).toBe('Entregado');
  });
});
