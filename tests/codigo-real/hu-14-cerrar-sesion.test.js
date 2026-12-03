// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it } from 'vitest';
import { logout } from '../../public/shared/auth.js';
import { estado, reiniciarFirebaseFalso } from '../soporte/firebase-falso.js';

beforeEach(() => {
  reiniciarFirebaseFalso();
  sessionStorage.clear();
  window.location.href = '../cajera/registrar-pedido.html';
});

describe('HU-14 Cerrar sesión · código real', () => {
  it('CP-HU14-03 | CA02 cierra la sesión de inmediato y vuelve al inicio de sesión', async () => {
    sessionStorage.setItem('currentUserRole', 'cajera');
    sessionStorage.setItem('currentUsername', 'cajera01');
    await logout();
    expect(estado.llamadas).toContainEqual({ op: 'signOut' });
    expect(sessionStorage.getItem('currentUserRole')).toBeNull();
    expect(sessionStorage.getItem('currentUsername')).toBeNull();
    expect(window.location.href).toBe('../login/index.html');
  });
});
