// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getUserRole, login, redirectToRoleHome } from '../../public/shared/auth.js';
import { estado, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

beforeEach(() => {
  reiniciarFirebaseFalso();
  sessionStorage.clear();
  window.location.href = '';
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  estado.cuentasAuth.set('admin@empresa.pe', 'Secreta1');
  estado.cuentasAuth.set('cajera01@burger.local', 'Clave123');
  estado.cuentasAuth.set('cocina01@burger.local', 'Clave123');
  sembrar('usuarios', 'cajera', { rol: 'cajera', usuario: 'Cajera01', usuarioLower: 'cajera01' });
});

describe('HU-13 Iniciar sesión · código real', () => {
  it('CP-HU13-09 | CA02 el administrador inicia sesión con su correo', async () => {
    const { role } = await login('admin@empresa.pe', 'Secreta1');
    expect(role).toBe('admin');
    expect(estado.llamadas).toContainEqual({ op: 'signIn', email: 'admin@empresa.pe' });
  });

  it('CP-HU13-10 | CA03 cajera ingresa solo con su usuario o con el dominio corporativo', async () => {
    expect((await login('Cajera01', 'Clave123')).role).toBe('cajera');
    expect((await login('cajera01@burger.local', 'Clave123')).role).toBe('cajera');
    const correos = estado.llamadas.filter((l) => l.op === 'signIn').map((l) => l.email);
    expect(correos).toEqual(['cajera01@burger.local', 'cajera01@burger.local']);
  });

  it('CP-HU13-11 | CA04 credenciales incorrectas o vacías dan el mismo mensaje genérico', async () => {
    await expect(login('admin@empresa.pe', 'otra')).rejects.toThrow('Credenciales inválidas.');
    await expect(login('noexiste@empresa.pe', 'Secreta1')).rejects.toThrow('Credenciales inválidas.');
    await expect(login('cajera01', 'otra')).rejects.toThrow('Credenciales inválidas.');
    await expect(login('', '')).rejects.toThrow('Credenciales inválidas.');
  });

  it('CP-HU13-12 | CA05 una cuenta operativa no creada por el administrador se trata como inválida', async () => {
    await expect(login('cocina01', 'Clave123')).rejects.toThrow('Credenciales inválidas.');
    expect(estado.llamadas.filter((l) => l.op === 'signOut').length).toBeGreaterThan(0);
    expect(sessionStorage.getItem('currentUserRole')).toBeNull();
  });

  it('CP-HU13-13 | CA06 redirige a la pantalla principal de cada rol', () => {
    redirectToRoleHome('cajera');
    expect(window.location.href).toBe('../cajera/registrar-pedido.html');
    redirectToRoleHome('cocina');
    expect(window.location.href).toBe('../cocina/pedidos.html');
    redirectToRoleHome('admin');
    expect(window.location.href).toBe('../admin/index.html');
  });

  it('CP-HU13-14 | CA01 el rol se deduce de la credencial, sin pedir seleccionarlo', () => {
    expect(getUserRole('admin@empresa.pe')).toBe('admin');
    expect(getUserRole('cajera01@burger.local')).toBe('cajera');
    expect(getUserRole('cocina01@burger.local')).toBe('cocina');
  });

  it('CP-HU13-15 | CA08 tras iniciar sesión el rol queda guardado para la sesión', async () => {
    await login('Cajera01', 'Clave123');
    expect(sessionStorage.getItem('currentUserRole')).toBe('cajera');
  });
});
