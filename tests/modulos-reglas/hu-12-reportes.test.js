// Pruebas sobre los módulos de reglas public/shared/*-rules.js. La aplicación
// publicada NO importa estos módulos: sus casos se conservan porque
// se comportan igual que el código de main (ver Documentacion/CASOS_DE_PRUEBA_CA_15_HU.md).
import { describe, expect, it } from 'vitest';
import { calcularResumenVentas, rangoFechasValido, resumenMotivos } from '../../public/shared/admin-rules.js';

const pedidos = [
  { total: 30, modalidadPago: 'Efectivo', productos: [{ id: 'p1', nombre: 'Hamburguesa', cantidad: 2, precio: 15 }] },
  { total: 20, modalidadPago: 'Híbrido', pagoHibridoYape: 10, pagoHibridoPlin: 10, productos: [{ id: 'p2', nombre: 'Papas', cantidad: 2, precio: 10 }] },
  { total: 0, modalidadPago: 'Sin costo (S/ 0.00)', esReposicion: true, productos: [{ id: 'p1', nombre: 'Hamburguesa', cantidad: 1, precio: 15 }] }
];

describe('HU-12 Consultar ganancias e incidencias', () => {
  it('CP-HU12-01 | CA01 valida rangos cronológicos', () => {
    expect(rangoFechasValido('2026-11-01', '2026-11-27')).toBe(true);
    expect(rangoFechasValido('2026-11-27', '2026-11-01')).toBe(false);
  });

  it('CP-HU12-02 | CA04 y CA05 calcula ventas y modalidades, excluyendo el costo de reposición', () => {
    const resumen = calcularResumenVentas(pedidos);
    expect(resumen.ventasBrutas).toBe(50);
    expect(resumen.pagos).toMatchObject({ Efectivo: 30, Yape: 10, Plin: 10, Transferencia: 0 });
  });

  it('CP-HU12-04 | CA11 resume la cantidad de incidencias por motivo', () => {
    expect(resumenMotivos([{ motivo: 'Producto incorrecto' }, { motivo: 'Producto incorrecto' }, { motivo: 'Otro' }])).toEqual({ 'Producto incorrecto': 2, Otro: 1 });
  });
});
