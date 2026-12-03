// Pruebas unitarias sobre el código real de la aplicación publicada.
// public/cocina/pedidos.js llama a calculateOrderState después de cada cambio de estado.
import { describe, expect, it } from 'vitest';
import { calculateOrderState } from '../../public/shared/utils.js';

describe('HU-09 Actualizar estado de productos · código real', () => {
  it('CP-HU09-07 | CA06 el estado general se recalcula al cambiar el estado de un producto', () => {
    const pedido = [
      { tipo: 'Servicio inmediato', estado: 'Pendiente' },
      { tipo: 'Con preparación', estado: 'Pendiente' }
    ];
    expect(calculateOrderState(pedido)).toBe('Pendiente');
    pedido[0].estado = 'Listo';
    expect(calculateOrderState(pedido)).toBe('En preparación');
    pedido[1].estado = 'Listo';
    expect(calculateOrderState(pedido)).toBe('Listo');
  });
});
