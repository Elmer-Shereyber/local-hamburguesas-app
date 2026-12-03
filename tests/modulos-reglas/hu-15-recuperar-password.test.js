// Pruebas sobre los módulos de reglas public/shared/*-rules.js. La aplicación
// publicada NO importa estos módulos: sus casos se conservan porque
// se comportan igual que el código de main (ver Documentacion/ANEXO_AUDITORIA_PRUEBAS.md).
import { describe, expect, it } from 'vitest';
import { puedeRecuperarPassword } from '../../public/shared/auth-rules.js';

describe('HU-15 Recuperar contraseña', () => {
  it('CP-HU15-01 | CA01 permite mostrar recuperación al correo del administrador', () => {
    expect(puedeRecuperarPassword('admin@empresa.pe')).toBe(true);
  });
});
