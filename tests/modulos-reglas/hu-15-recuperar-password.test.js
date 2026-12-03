// Pruebas sobre los módulos de reglas public/shared/*-rules.js. La aplicación
// publicada NO importa estos módulos: ver «Correspondencia con el código desplegado»
// en Documentacion/CASOS_DE_PRUEBA_CA_15_HU.md.
import { describe, expect, it } from 'vitest';
import { puedeRecuperarPassword } from '../../public/shared/auth-rules.js';

describe('HU-15 Recuperar contraseña', () => {
  it('CP-HU15-01 | CA01 permite mostrar recuperación al correo del administrador', () => {
    expect(puedeRecuperarPassword('admin@empresa.pe')).toBe(true);
  });
});
