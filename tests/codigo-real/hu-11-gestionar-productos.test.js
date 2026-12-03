// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it } from 'vitest';
import { actualizarProducto, crearProducto, eliminarProducto } from '../../public/shared/db.js';
import { normalizarTipo } from '../../public/shared/utils.js';
import { documentos, leer, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

beforeEach(() => {
  reiniciarFirebaseFalso();
  sembrar('productos', 'p1', { nombre: 'Hamburguesa Royal', precio: 18, tipo: 'Con preparación', disponible: true });
  sembrar('productos', 'p2', { nombre: 'Gaseosa', precio: 5, tipo: 'Servicio inmediato', disponible: true });
});

describe('HU-11 Gestionar productos · código real', () => {
  it('CP-HU11-06 | CA01 exige nombre y precio positivo', async () => {
    await expect(crearProducto({ nombre: '   ', precio: 10, tipo: 'Con preparación' })).rejects.toThrow('obligatorio');
    for (const precio of [0, -1, 'abc']) {
      await expect(crearProducto({ nombre: 'Papas', precio, tipo: 'Con preparación' })).rejects.toThrow('valor positivo');
    }
  });

  it('CP-HU11-07 | CA01 y CA03 crea el producto con su tipo y Disponible por defecto', async () => {
    const creado = await crearProducto({ nombre: '  Papas fritas ', precio: '7.5', tipo: 'servicio inmediato' });
    expect(leer('productos', creado.id)).toMatchObject({ nombre: 'Papas fritas', precio: 7.5, tipo: 'Servicio inmediato', disponible: true });
  });

  it('CP-HU11-08 | CA02 rechaza un nombre existente sin distinguir mayúsculas ni espacios al inicio o final', async () => {
    await expect(crearProducto({ nombre: ' hamburguesa ROYAL ', precio: 20, tipo: 'Con preparación' })).rejects.toThrow('Ya existe un producto');
  });

  it('CP-HU11-09 | CA04 modifica nombre y precio sin cambiar el identificador', async () => {
    await actualizarProducto('p1', { nombre: 'Hamburguesa Royal', precio: 19.9 });
    expect(leer('productos', 'p1')).toMatchObject({ nombre: 'Hamburguesa Royal', precio: 19.9 });
    expect(documentos('productos').map((p) => p.id).sort()).toEqual(['p1', 'p2']);
  });

  it('CP-HU11-10 | CA04 al modificar aplica la misma validación de nombre único', async () => {
    await expect(actualizarProducto('p2', { nombre: 'HAMBURGUESA royal', precio: 5 })).rejects.toThrow('Ya existe otro producto');
  });

  it('CP-HU11-11 | CA05 el tipo no cambia al modificar el producto', async () => {
    await actualizarProducto('p1', { nombre: 'Royal', precio: 18, tipo: 'Servicio inmediato' });
    expect(leer('productos', 'p1').tipo).toBe('Con preparación');
  });

  it('CP-HU11-12 | CA08 eliminar un producto no modifica los pedidos registrados', async () => {
    const pedido = { productos: [{ id: 'p1', nombre: 'Hamburguesa Royal', precio: 18, cantidad: 1 }] };
    sembrar('pedidos', 'v1', pedido);
    await eliminarProducto('p1');
    expect(leer('productos', 'p1')).toBeUndefined();
    expect(leer('pedidos', 'v1')).toEqual(pedido);
  });

  it('CP-HU11-13 | CA01 normalizarTipo reconoce los dos tipos sin importar mayúsculas ni tildes', () => {
    for (const tipo of ['Servicio inmediato', 'SERVICIO INMEDIATO', 'servicio inmediato']) {
      expect(normalizarTipo(tipo)).toBe('Servicio inmediato');
    }
    for (const tipo of ['Con preparación', 'con preparacion', 'CON PREPARACIÓN']) {
      expect(normalizarTipo(tipo)).toBe('Con preparación');
    }
  });
});
