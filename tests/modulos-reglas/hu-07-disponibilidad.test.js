// Pruebas sobre los módulos de reglas public/shared/*-rules.js. La aplicación
// publicada NO importa estos módulos: sus casos se conservan porque
// se comportan igual que el código de main (ver Documentacion/CASOS_DE_PRUEBA_CA_15_HU.md).
import { describe, expect, it } from 'vitest';
import { alternarDisponibilidad } from '../../public/shared/cocina-rules.js';

describe('HU-07 Gestionar disponibilidad de productos', () => {
  it('CP-HU07-01 | CA02 alterna de disponible a no disponible', () => {
    expect(alternarDisponibilidad({ id: 'p1', disponible: true })).toEqual({ id: 'p1', disponible: false });
  });
});
