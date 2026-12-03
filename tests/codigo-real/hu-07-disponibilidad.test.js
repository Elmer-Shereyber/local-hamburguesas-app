// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it } from 'vitest';
import { updateProductoDisponibilidad } from '../../public/shared/db.js';
import { leer, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

const producto = { nombre: 'Hamburguesa', precio: 15, tipo: 'Con preparación', disponible: true };
const pedidoEnCurso = { estadoGeneral: 'En preparación', productos: [{ id: 'h1', nombre: 'Hamburguesa', cantidad: 1, estado: 'En preparación' }] };

beforeEach(() => {
  reiniciarFirebaseFalso();
  sembrar('productos', 'h1', producto);
  sembrar('pedidos', 'p1', pedidoEnCurso);
});

describe('HU-07 Gestionar disponibilidad · código real', () => {
  it('CP-HU07-03 | CA02 updateProductoDisponibilidad cambia solo la disponibilidad', async () => {
    await updateProductoDisponibilidad('h1', false);
    expect(leer('productos', 'h1')).toEqual({ ...producto, disponible: false });
    await updateProductoDisponibilidad('h1', true);
    expect(leer('productos', 'h1')).toEqual(producto);
  });

  it('CP-HU07-04 | CA04 marcar No disponible no modifica los pedidos registrados', async () => {
    await updateProductoDisponibilidad('h1', false);
    expect(leer('pedidos', 'p1')).toEqual(pedidoEnCurso);
  });
});
