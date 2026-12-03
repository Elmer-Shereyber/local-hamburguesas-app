// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { crearCuentaOperativa, eliminarCuentaOperativa } from '../../public/shared/db.js';
import { estado, leer, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

beforeEach(() => {
  reiniciarFirebaseFalso();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('HU-10 Gestionar usuarios · código real', () => {
  it('CP-HU10-07 | CA01 solo se gestionan cuentas de Cajera y Cocina', async () => {
    await expect(crearCuentaOperativa({ rol: 'admin', usuario: 'jefe01', password: '123456' })).rejects.toThrow('no es válido');
  });

  it('CP-HU10-08 | CA01 no permite una segunda cuenta para el mismo rol', async () => {
    sembrar('usuarios', 'cajera', { rol: 'cajera', usuario: 'caja01', usuarioLower: 'caja01' });
    await expect(crearCuentaOperativa({ rol: 'cajera', usuario: 'caja02', password: '123456' })).rejects.toThrow('Ya existe una cuenta activa');
  });

  it('CP-HU10-09 | CA03 valida el formato del usuario: 4 a 20 letras o números', async () => {
    for (const usuario of ['abc', 'a'.repeat(21), 'caja 01', 'caja!']) {
      await expect(crearCuentaOperativa({ rol: 'cocina', usuario, password: '123456' })).rejects.toThrow('entre 4 y 20 caracteres');
    }
    await expect(crearCuentaOperativa({ rol: 'cocina', usuario: 'coc1', password: '123456' })).resolves.toMatchObject({ usuario: 'coc1' });
  });

  it('CP-HU10-10 | CA03 exige una contraseña de al menos 6 caracteres', async () => {
    await expect(crearCuentaOperativa({ rol: 'cocina', usuario: 'cocina01', password: '12345' })).rejects.toThrow('mínimo de 6 caracteres');
  });

  it('CP-HU10-11 | CA04 no permite un usuario que ya usa otra cuenta activa', async () => {
    sembrar('usuarios', 'cocina', { rol: 'cocina', usuario: 'Equipo01', usuarioLower: 'equipo01' });
    await expect(crearCuentaOperativa({ rol: 'cajera', usuario: 'EQUIPO01', password: '123456' })).rejects.toThrow('ya está siendo utilizado');
  });

  it('CP-HU10-12 | CA05 crea la credencial con el dominio corporativo @burger.local', async () => {
    const cuenta = await crearCuentaOperativa({ rol: 'cajera', usuario: 'Caja01', password: '123456' });
    expect(cuenta.email).toBe('caja01@burger.local');
    expect(estado.cuentasAuth.has('caja01@burger.local')).toBe(true);
    expect(leer('usuarios', 'cajera')).toMatchObject({ rol: 'cajera', usuario: 'Caja01', email: 'caja01@burger.local' });
  });

  it('CP-HU10-13 | CA06 eliminar la cuenta purga Firestore y Authentication y libera el rol', async () => {
    await crearCuentaOperativa({ rol: 'cajera', usuario: 'Caja01', password: '123456' });
    await eliminarCuentaOperativa('cajera');
    expect(leer('usuarios', 'cajera')).toBeUndefined();
    expect(estado.cuentasAuth.has('caja01@burger.local')).toBe(false);
    await expect(crearCuentaOperativa({ rol: 'cajera', usuario: 'Caja01', password: 'nueva123' })).resolves.toMatchObject({ email: 'caja01@burger.local' });
  });
});
