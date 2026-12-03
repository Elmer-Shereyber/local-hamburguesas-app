// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it } from 'vitest';
import { solicitarDevolucion } from '../../public/shared/db.js';
import { leer, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

const pedido = {
  id: 'p-030',
  codigo: '#030',
  estadoGeneral: 'Entregado',
  productos: [{ id: 'h1', nombre: 'Hamburguesa', precio: 15, cantidad: 2, estado: 'Listo' }]
};

function datosSolicitud(pedidoOriginal) {
  return {
    pedidoOriginal,
    productosAfectados: [{ id: 'h1', nombre: 'Hamburguesa', precio: 15, cantidad: 1 }],
    motivo: 'Producto incorrecto',
    observacion: '',
    montoTotal: 15,
    modalidad: 'Yape',
    datosModalidad: { telefono: '987654321', titular: 'Ana Pérez' },
    datosContacto: { nombre: 'Ana Pérez', telefono: '987654321' }
  };
}

beforeEach(() => {
  reiniciarFirebaseFalso();
  sembrar('pedidos', 'p-030', pedido);
});

describe('HU-05 Solicitar devolución · código real', () => {
  it('CP-HU05-08 | CA07 registra la solicitud vinculada en estado Solicitada', async () => {
    const id = await solicitarDevolucion(datosSolicitud(structuredClone(pedido)));
    expect(leer('devoluciones', id)).toMatchObject({
      pedidoId: 'p-030',
      estado: 'Solicitada',
      motivo: 'Producto incorrecto',
      monto: 15,
      modalidad: 'Yape',
      datosContacto: { nombre: 'Ana Pérez', telefono: '987654321' }
    });
  });

  it('CP-HU05-09 | CA08 marca el pedido como Devolución solicitada sin cambiar su estado general', async () => {
    await solicitarDevolucion(datosSolicitud(structuredClone(pedido)));
    const actualizado = leer('pedidos', 'p-030');
    expect(actualizado).toMatchObject({ tieneDevolucion: true, estadoDevolucion: 'Solicitada', estadoGeneral: 'Entregado' });
    expect(actualizado.productos[0].unidadesDevueltas).toBe(1);
  });

  it('CP-HU05-10 | CA10 una devolución sobre una reposición también cierra el pedido original', async () => {
    const reposicion = { id: 'r-1', codigo: 'Reposición del pedido #030', esReposicion: true, pedidoOrigenId: 'p-030', estadoGeneral: 'Entregado', productos: [{ id: 'h1', cantidad: 1 }] };
    sembrar('pedidos', 'r-1', reposicion);
    const id = await solicitarDevolucion(datosSolicitud(structuredClone(reposicion)));
    expect(leer('devoluciones', id)).toMatchObject({ esDevolucionDeReposicion: true, pedidoOrigenId: 'p-030' });
    expect(leer('pedidos', 'p-030')).toMatchObject({ tieneDevolucion: true, estadoDevolucion: 'Solicitada' });
  });
});
