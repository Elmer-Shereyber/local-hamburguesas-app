// Firebase falso, en memoria, SOLO para las pruebas unitarias.
// Vitest redirige los imports de https://www.gstatic.com/firebasejs/10.10.0/*.js
// a este archivo (ver vitest.config.js). La aplicación publicada no lo usa.
//
// Permite ejecutar las funciones reales de public/shared/db.js y auth.js sin
// conectarse a Firebase y sin tocar datos reales.

export const estado = {
  colecciones: new Map(),      // nombre -> Map(id -> datos)
  cuentasAuth: new Map(),      // email -> password
  llamadas: [],                // registro de operaciones de escritura y sesión
  siguienteId: 1
};

export function reiniciarFirebaseFalso() {
  estado.colecciones = new Map();
  estado.cuentasAuth = new Map();
  estado.llamadas = [];
  estado.siguienteId = 1;
}

function tabla(nombre) {
  if (!estado.colecciones.has(nombre)) estado.colecciones.set(nombre, new Map());
  return estado.colecciones.get(nombre);
}

export function sembrar(coleccion, id, datos) {
  tabla(coleccion).set(id, structuredCloneSeguro(datos));
}

export function leer(coleccion, id) {
  return tabla(coleccion).get(id);
}

export function documentos(coleccion) {
  return [...tabla(coleccion).entries()].map(([id, datos]) => ({ id, ...datos }));
}

// Marca de tiempo compatible con los métodos que usa la aplicación.
export function marcaTiempo(fecha) {
  const d = new Date(fecha);
  return { toDate: () => new Date(d), toMillis: () => d.getTime(), __marca: d.toISOString() };
}

function structuredCloneSeguro(v) {
  if (v === null || typeof v !== 'object') return v;
  if (typeof v.toMillis === 'function') return v;
  if (Array.isArray(v)) return v.map(structuredCloneSeguro);
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, structuredCloneSeguro(x)]));
}

function snapshotDoc(coleccion, id) {
  const datos = tabla(coleccion).get(id);
  return { id, exists: () => datos !== undefined, data: () => structuredCloneSeguro(datos) };
}

function snapshotConsulta(docs) {
  return {
    docs: docs.map(({ id, ...datos }) => ({ id, data: () => structuredCloneSeguro(datos) })),
    empty: docs.length === 0
  };
}

function ejecutarConsulta(ref) {
  const nombre = ref.tipo === 'consulta' ? ref.coleccion : ref.ruta;
  let docs = documentos(nombre);
  for (const r of ref.restricciones || []) {
    if (r.tipo === 'where') {
      docs = docs.filter((d) => (r.op === '==' ? d[r.campo] === r.valor : r.op === 'in' ? r.valor.includes(d[r.campo]) : true));
    }
  }
  return docs;
}

// ---------------- firebase-app ----------------
export function initializeApp(config, nombre) {
  return { config, nombre: nombre || '[DEFAULT]' };
}

// ---------------- firebase-firestore ----------------
export function getFirestore() {
  return { tipo: 'firestore' };
}

export function collection(_db, nombre) {
  return { tipo: 'coleccion', ruta: nombre };
}

export function doc(base, nombre, id) {
  if (base && base.tipo === 'coleccion') {
    const nuevoId = nombre || `auto-${estado.siguienteId++}`;
    return { tipo: 'documento', coleccion: base.ruta, id: nuevoId };
  }
  return { tipo: 'documento', coleccion: nombre, id };
}

export function where(campo, op, valor) {
  return { tipo: 'where', campo, op, valor };
}

export function orderBy(campo, direccion = 'asc') {
  return { tipo: 'orderBy', campo, direccion };
}

export function query(coleccionRef, ...restricciones) {
  return { tipo: 'consulta', coleccion: coleccionRef.ruta, restricciones };
}

export async function getDoc(ref) {
  return snapshotDoc(ref.coleccion, ref.id);
}

export async function getDocs(ref) {
  return snapshotConsulta(ejecutarConsulta(ref));
}

export async function addDoc(coleccionRef, datos) {
  const id = `auto-${estado.siguienteId++}`;
  tabla(coleccionRef.ruta).set(id, structuredCloneSeguro(datos));
  estado.llamadas.push({ op: 'addDoc', coleccion: coleccionRef.ruta, id, datos });
  return { id };
}

export async function setDoc(ref, datos) {
  tabla(ref.coleccion).set(ref.id, structuredCloneSeguro(datos));
  estado.llamadas.push({ op: 'setDoc', coleccion: ref.coleccion, id: ref.id, datos });
}

export async function updateDoc(ref, cambios) {
  const actual = tabla(ref.coleccion).get(ref.id);
  if (actual === undefined) throw new Error(`No existe ${ref.coleccion}/${ref.id}`);
  tabla(ref.coleccion).set(ref.id, { ...actual, ...structuredCloneSeguro(cambios) });
  estado.llamadas.push({ op: 'updateDoc', coleccion: ref.coleccion, id: ref.id, datos: cambios });
}

export async function deleteDoc(ref) {
  tabla(ref.coleccion).delete(ref.id);
  estado.llamadas.push({ op: 'deleteDoc', coleccion: ref.coleccion, id: ref.id });
}

export function onSnapshot(ref, ...resto) {
  const callback = resto.find((x) => typeof x === 'function');
  callback(snapshotConsulta(ejecutarConsulta(ref)));
  return () => {};
}

export function serverTimestamp() {
  return { __serverTimestamp: true };
}

// ---------------- firebase-auth ----------------
export function getAuth() {
  return { currentUser: null };
}

function errorAuth(code) {
  const e = new Error(code);
  e.code = code;
  return e;
}

export async function signInWithEmailAndPassword(auth, email, password) {
  estado.llamadas.push({ op: 'signIn', email });
  if (estado.cuentasAuth.get(email) !== password) throw errorAuth('auth/invalid-credential');
  const user = { email, uid: `uid-${email}` };
  auth.currentUser = user;
  return { user };
}

export async function createUserWithEmailAndPassword(auth, email, password) {
  if (estado.cuentasAuth.has(email)) throw errorAuth('auth/email-already-in-use');
  estado.cuentasAuth.set(email, password);
  estado.llamadas.push({ op: 'createUser', email });
  const user = { email, uid: `uid-${email}` };
  auth.currentUser = user;
  return { user };
}

export async function signOut(auth) {
  estado.llamadas.push({ op: 'signOut' });
  if (auth) auth.currentUser = null;
}

export async function deleteUser(user) {
  estado.cuentasAuth.delete(user.email);
  estado.llamadas.push({ op: 'deleteUser', email: user.email });
}

export async function updatePassword(user, password) {
  estado.cuentasAuth.set(user.email, password);
}

export async function sendPasswordResetEmail(_auth, email) {
  estado.llamadas.push({ op: 'sendPasswordResetEmail', email });
}

export function onAuthStateChanged(_auth, callback) {
  estado.llamadas.push({ op: 'onAuthStateChanged' });
  return () => {};
}
