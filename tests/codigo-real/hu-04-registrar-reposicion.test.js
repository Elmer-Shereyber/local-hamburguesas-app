// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it } from 'vitest';
import { registrarReposicion } from '../../public/shared/db.js';
import { leer, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

const hamburguesa = { id: 'h1', nombre: 'Hamburguesa', precio: 15, tipo: 'Con preparación' };
const pedidoOriginal = {
  id: 'p-025',
  codigo: '#025',
  estadoGeneral: 'Entregado',
  datosEmisor: { ruc: '20123456789' },
  productos: [{ ...hamburguesa, cantidad: 2, estado: 'Listo' }]
};

async function reponerUnaHamburguesa() {
  return registrarReposicion({
    pedidoOriginal: structuredClone(pedidoOriginal),
    productosReemplazo: [{ ...hamburguesa, cantidad: 1 }],
    productosOriginalesAfectados: [{ id: 'h1', cantidad: 1 }],
    motivo: 'Producto en mal estado',
    observacion: '',
    diferenciaTotal: 0
  });
}

beforeEach(() => {
  reiniciarFirebaseFalso();
  sembrar('pedidos', 'p-025', pedidoOriginal);
});

describe('HU-04 Registrar reposición · código real', () => {
  it('CP-HU04-08 | CA06 y CA07 crea un pedido de reposición sin costo, vinculado y Pendiente', async () => {
    const id = await reponerUnaHamburguesa();
    expect(leer('pedidos', id)).toMatchObject({
      esReposicion: true,
      pedidoOrigenId: 'p-025',
      codigo: 'Reposición del pedido #025',
      total: 0,
      modalidadPago: 'Sin costo (S/ 0.00)',
      estadoGeneral: 'Pendiente'
    });
  });

  it('CP-HU04-09 | CA10 el pedido de reposición contiene solo los productos de reemplazo', async () => {
    const id = await reponerUnaHamburguesa();
    expect(leer('pedidos', id).productos).toEqual([
      { id: 'h1', nombre: 'Hamburguesa', precio: 15, tipo: 'Con preparación', cantidad: 1, estado: 'Pendiente' }
    ]);
  });

  it('CP-HU04-10 | CA09 marca el pedido original sin cambiar su estado general', async () => {
    const id = await reponerUnaHamburguesa();
    const original = leer('pedidos', 'p-025');
    expect(original).toMatchObject({ tieneReposicion: true, estadoGeneral: 'Entregado', reposicionesIds: [id] });
    expect(original.productos[0].unidadesRepuestas).toBe(1);
  });
});
