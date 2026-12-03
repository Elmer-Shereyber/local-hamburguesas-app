// Sustitutos mínimos de sessionStorage y window.location para ejecutar en Node
// las funciones reales de public/shared/auth.js. Solo se usan en las pruebas.

class AlmacenSesion {
  constructor() { this.datos = new Map(); }
  getItem(k) { return this.datos.has(k) ? this.datos.get(k) : null; }
  setItem(k, v) { this.datos.set(k, String(v)); }
  removeItem(k) { this.datos.delete(k); }
  clear() { this.datos.clear(); }
}

globalThis.sessionStorage = new AlmacenSesion();
globalThis.window = globalThis.window || {};
globalThis.window.location = { href: '' };
