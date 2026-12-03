// Pruebas sobre los módulos de reglas public/shared/*-rules.js. La aplicación
// publicada NO importa estos módulos: sus casos se conservan porque
// se comportan igual que el código de main (ver Documentacion/CASOS_DE_PRUEBA_CA_15_HU.md).
import { describe, expect, it } from 'vitest';
import { validarProducto } from '../../public/shared/admin-rules.js';

describe('HU-11 Gestionar productos', () => {
  it('CP-HU11-01 | CA01 acepta nombre, precio positivo y tipo permitido', () => {
    expect(validarProducto({ nombre: 'Hamburguesa', precio: 15, tipo: 'Con preparación' })).toEqual({ valido: true, errores: [] });
  });

  it('CP-HU11-04 | CA04 permite editar el mismo producto', () => {
    const existentes = [{ id: 'p1', nombre: 'Hamburguesa' }];
    expect(validarProducto({ id: 'p1', nombre: 'Hamburguesa', precio: 16, tipo: 'Con preparación' }, existentes).valido).toBe(true);
  });
});
