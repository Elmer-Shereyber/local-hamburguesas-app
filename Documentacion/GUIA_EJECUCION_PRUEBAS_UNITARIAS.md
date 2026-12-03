# Guía metodológica de diseño y ejecución de pruebas

## Objetivo

Esta guía documenta cómo se seleccionaron los datos de prueba, qué comprueba cada aserción y cómo reproducir los resultados de las 15 historias de usuario (HU). El [informe de resultados](CASOS_DE_PRUEBA_CA_15_HU.md) reúne la evidencia obtenida. Para los criterios de aceptación (CA) que dependen de la aplicación desplegada, esta guía especifica las condiciones iniciales, los pasos y la evidencia que permitirá completar el informe.

## Requisitos

- Git instalado (`git --version`).
- Node.js 20 o superior (`node --version`) y npm.
- Repositorio ubicado en la rama `pruebas-unitarias`.

## Relación con la aplicación desplegada

La página publicada en Netlify (https://local-burguer.netlify.app) se genera desde la carpeta `public/` de la rama `main`. Las pruebas viven en una rama aparte, `pruebas-unitarias`, que parte de `main` y **solo agrega archivos**:

| Archivo o carpeta | Para qué sirve |
|---|---|
| `tests/codigo-real/` | 13 suites (48 casos) que importan el código real de la aplicación: `public/shared/utils.js`, `db.js` y `auth.js`. |
| `tests/modulos-reglas/` | 14 suites (74 casos) sobre los módulos `*-rules.js`, que la página no usa. Se conservan los casos que se comportan igual que `main`. |
| `tests/soporte/` y `vitest.config.js` | Firebase en memoria y sustitutos de `sessionStorage` y `window.location`, usados solo por las pruebas. |
| `Documentacion/` | Este documento, el informe `CASOS_DE_PRUEBA_CA_15_HU.md`, el `ANEXO_AUDITORIA_PRUEBAS.md` y la carpeta `evidencias/`. |
| `package.json` y `package-lock.json` | Declaran Vitest para instalarlo con npm. |
| `public/shared/*-rules.js` (7 módulos) | Reglas de negocio que importan las pruebas: `admin`, `auth`, `cocina`, `comprobante`, `consulta-pedidos`, `incidencia` y `pedido`. |
| `.gitignore` | Evita subir `node_modules/` y reportes de pruebas. |

Ningún archivo existente de la aplicación (`auth.js`, `db.js`, `firebase-config.js`, páginas HTML, estilos) se modifica, y ninguna página importa los módulos `*-rules.js`. Por eso esta rama no cambia el comportamiento ni la apariencia de la página publicada.

Las pruebas de `tests/codigo-real/` sí ejecutan el código de la página. Las páginas importan Firebase desde la CDN de Google; durante las pruebas, `vitest.config.js` redirige esos imports a `tests/soporte/firebase-falso.js`, una base de datos en memoria. Así se ejecutan las funciones reales sin conectarse a Firebase y sin leer ni escribir datos reales.

Esta rama reemplaza a la rama anterior `pruebas-unitarias-guiadas`, que además modificaba código de la aplicación (sesiones, transacciones, emuladores y estilos).

## Obtener el repositorio e instalar

Primera vez, desde PowerShell:

```powershell
git clone https://github.com/KohakuAzureFire/local-hamburguesas-app.git
cd local-hamburguesas-app
git checkout pruebas-unitarias
npm install
```

Si ya se tenía el repositorio clonado:

```powershell
cd local-hamburguesas-app
git fetch
git checkout pruebas-unitarias
git pull
npm install
```

## Ejecutar todas las pruebas una vez

```powershell
npm test -- --run
```

Resultado de referencia:

```text
Test Files  27 passed (27)
Tests       122 passed (122)
```

Para ejecutar solo un grupo:

```powershell
npx vitest run tests/codigo-real
npx vitest run tests/modulos-reglas
```

## Ejecutar en modo interactivo

```powershell
npm test
```

Vitest queda observando cambios y repite las pruebas al guardar un archivo. Para salir se presiona `q`.

## Ver los resultados en el navegador (Vitest UI)

Para presentar los resultados se puede usar la interfaz gráfica de Vitest:

```powershell
npx vitest --ui
```

1. La primera vez Vitest avisa `MISSING DEPENDENCY Cannot find dependency '@vitest/ui'` y pregunta si se desea instalar. Se responde `yes` y, al terminar, se vuelve a ejecutar `npx vitest --ui`.
2. La terminal muestra una línea como `UI started at http://localhost:51204/__vitest__/?token=...`. Se abre **esa dirección completa, con el token** (en la terminal basta `Ctrl + clic`). Si se abre `http://localhost:51204/__vitest__/` sin el token, la página muestra «Vitest UI requires authentication».
3. El token cambia en cada ejecución, así que se copia de nuevo cada vez.
4. En la interfaz, el contador superior debe indicar `PASS (15)` y `FAIL (0)`. Cada archivo `hu-XX` se despliega para ver sus casos `CP-HUxx-yy | CAzz ...`.
5. Al seleccionar un caso, la pestaña **Report** muestra el resultado y la pestaña **Code** muestra las líneas de la prueba. El botón ▶ vuelve a ejecutar todo y el buscador filtra por texto, por ejemplo `HU-02` o `700`.
6. Para cerrar la interfaz se presiona `Ctrl + C` en la terminal.

Al instalar `@vitest/ui`, npm lo agrega a `package.json` y `package-lock.json` locales. Esos cambios pueden subirse a la rama o descartarse; no afectan las pruebas ni la aplicación.

## Ejecutar una HU específica

Ejemplo para HU-11 (código real y módulo de reglas):

```powershell
npx vitest run tests/codigo-real/hu-11-gestionar-productos.test.js tests/modulos-reglas/hu-11-gestionar-productos.test.js
```

## Estructura

```text
tests/
├── codigo-real/          # importan public/shared/utils.js, db.js y auth.js
│   ├── hu-02-emitir-comprobante.test.js
│   ├── ...
│   └── hu-14-cerrar-sesion.test.js
├── modulos-reglas/       # importan public/shared/*-rules.js
│   ├── hu-01-registrar-pedido.test.js
│   ├── ...
│   └── hu-15-recuperar-password.test.js
└── soporte/
    ├── firebase-falso.js
    └── navegador-falso.js
```

Cada HU tiene un archivo propio en cada grupo (HU-01 y HU-15 no tienen archivo en `codigo-real/` porque su lógica está dentro de la pantalla). El nombre de cada prueba comienza con el identificador usado en `CASOS_DE_PRUEBA_CA_15_HU.md`:

```javascript
it('CP-HU01-03 | CA03 acepta cantidades 1 y 10, pero rechaza 0 y 11', () => {
  expect(esCantidadValida(1)).toBe(true);
  expect(esCantidadValida(10)).toBe(true);
  expect(esCantidadValida(0)).toBe(false);
  expect(esCantidadValida(11)).toBe(false);
});
```

## Patrón Arrange, Act, Assert

1. **Arrange:** preparar los datos de prueba.
2. **Act:** ejecutar la función bajo prueba.
3. **Assert:** comparar el resultado obtenido con el esperado.

En casos simples, Arrange y Act pueden escribirse directamente dentro del `expect`, sin perder claridad.

## Interpretación

- `passed` se registra en el informe como **PASS**: el resultado obtenido coincide con el esperado.
- `failed` se registra como **FAIL**: existe una diferencia; Vitest muestra el archivo, la línea, el valor esperado y el recibido.
- Un caso diseñado que todavía no se ejecutó se registra como **NO EJECUTADO**, y uno bloqueado por el entorno como **PENDIENTE**. Ninguno de los dos cuenta como aprobado.
- Un PASS de tipo «Unitaria · código de la aplicación» confirma la función real que usa la página, con Firebase simulado. Un PASS de tipo «Unitaria · reglas replicadas» confirma la regla del módulo `*-rules.js`, que la página no importa; el [anexo de auditoría](ANEXO_AUDITORIA_PRUEBAS.md) indica dónde está la regla original.
- Los CA que dependen de interfaz, Firebase, tiempo real o proveedores externos se identifican en el documento principal como no correspondientes a una unidad aislada.

## Agregar o modificar un caso

1. Revisar la HU y el CA en la documentación original.
2. Definir datos válidos, inválidos o de frontera.
3. Asignar el siguiente identificador `CP-HUxx-yy`.
4. Agregar el caso al archivo de su HU.
5. Actualizar `CASOS_DE_PRUEBA_CA_15_HU.md` con los mismos datos y resultado esperado.
6. Ejecutar `npm test -- --run`.

## Cómo se construyó la suite

La especificación se tomó de las cinco épicas de esta carpeta. Para cada HU se leyó el enunciado de sus CA, se identificó qué decisión toma el código y se eligieron entradas capaces de distinguir una implementación correcta de una incorrecta. Cada archivo de Vitest agrupa una historia con `describe`; cada `it` conserva el ID del caso y su CA. Las pruebas de `tests/codigo-real/` importan las funciones que usa la página (`utils.js`, `db.js`, `auth.js`). Para comprobar que pueden fallar, se alteraron ocho líneas del código real, una por vez, y en cada caso falló la prueba correspondiente ([verificación](evidencias/unitarias/verificacion-mutaciones.md)). Las de `tests/modulos-reglas/` importan los módulos `*-rules.js`, que reproducen reglas escritas dentro de las pantallas; la página no los importa.

**Selección de datos de frontera.** El criterio CA03 de [HU-01 · Registrar pedido](1_Gestionar_Pedidos.md) admite de 1 a 10 unidades por producto. Una implementación que usara `cantidad < 10` aceptaría 5 pero rechazaría 10. Para detectar errores en ambos extremos se eligieron 0, 1, 10 y 11.

| Cantidad | Resultado esperado de `esCantidadValida` | Defecto que revelaría un fallo |
|---:|---|---|
| 0 | `false` | Se admitió una cantidad inferior al mínimo |
| 1 | `true` | Se excluyó el mínimo permitido |
| 10 | `true` | Se excluyó el máximo permitido |
| 11 | `false` | Se admitió una cantidad superior al máximo |

Busca `CP-HU01-03` en [la prueba de HU-01](../tests/modulos-reglas/hu-01-registrar-pedido.test.js). Cada número es la entrada, la llamada a la función es la acción y `toBe` compara la salida con la predicción escrita antes de ejecutar. Para ver esa prueba por nombre:

```powershell
npx vitest run tests/modulos-reglas/hu-01-registrar-pedido.test.js -t CP-HU01-03 --reporter=verbose
```

## Procedimiento de verificación en el entorno desplegado

1. **Identifica la versión.** La página publicada corresponde a la rama `main`. En tu clon ejecuta `git switch main`, `git pull --ff-only` y `git rev-parse --short HEAD`, y registra ese commit como la versión probada. Las reglas unitarias se ejecutan desde la rama `pruebas-unitarias`. Ejecuta la suite como se explica arriba para obtener la referencia unitaria.
2. **Prepara el entorno.** Usa la URL de pruebas que publique el equipo desde `public/`, cuentas de prueba para los roles que intervienen y pedidos identificables. Comprueba que puedes iniciar sesión y consultar el catálogo. La [configuración](../public/shared/firebase-config.js) usa el proyecto de Firebase de producción incluso en localhost, por lo que todo pedido o cuenta creado durante estas pruebas queda en los datos reales; usa datos identificables como de prueba.
3. **Selecciona el criterio.** Abre el [informe por HU](CASOS_DE_PRUEBA_CA_15_HU.md). Hay 72 CA clasificados como «Requiere interfaz/integración» y 43 marcados como «Unitaria parcial · interfaz pendiente»; en estos últimos la regla ya pasó en Vitest y falta comprobar su parte observable. Por ejemplo, HU-01/CA01 contiene tanto la regla de disponibilidad como el estado deshabilitado del control en caja.
4. **Diseña el caso antes de probar.** Copia el ID del CA, indica el rol, la pantalla inicial y los datos concretos. Escribe una acción reproducible y lo que debería poder observar otra persona. Asigna un ID distinto a cada escenario, por ejemplo `INT-HU03-CA07-01`. Elige escenarios adicionales cuando el criterio tenga varias condiciones.
5. **Ejecuta y conserva evidencia.** Anota qué ocurrió, fecha, versión y captura o registro. Usa «Aprobada» cuando coincida con lo esperado, «Fallida» cuando observes una diferencia y «Bloqueada» cuando falte un requisito del entorno. Si falla, conserva el primer resultado y añade la repetición con el commit corregido.
6. **Actualiza el informe.** Añade el caso bajo su HU, identifica el nivel (interfaz o integración) y enlaza la evidencia. Actualiza el resumen por nivel. Marca un CA como verificado de forma integral cuando exista evidencia para todas las condiciones de su enunciado. Varias ejecuciones sobre un mismo CA siguen correspondiendo a un solo criterio.

### Protocolo INT-HU03-CA07-01 · Sincronización entre caja y cocina

| Campo | INT-HU03-CA07-01 · Actualización de estados |
|---|---|
| Preparación | Abrir caja y cocina con sus cuentas en perfiles distintos. Desde caja emitir un pedido con una hamburguesa con preparación. Anotar su comprobante. |
| Acción | En caja, abrir la consulta del día y localizar ese pedido. En cocina, iniciar la preparación de la hamburguesa. Mantener abierta la consulta de caja. |
| Resultado esperado | El mismo pedido pasa de «Pendiente» a «En preparación» en caja sin recargar la pantalla. |
| Evidencia | Grabar ambas vistas o tomar capturas con el comprobante y el estado antes y después. |
| Resultado obtenido y estado | Pendiente de ejecución en la versión publicada. |

Para repetir este flujo de forma automatizada, reproduce esas acciones con dos contextos de navegador en Playwright. Comprueba primero que caja muestra «Pendiente», dispara la acción desde cocina y espera que **esa misma fila** muestre «En preparación». Ese cambio observado por el segundo usuario es la evidencia que pide el CA.

### Plantilla para los siguientes resultados

| ID / CA | Nivel y rol | Datos y pasos | Esperado | Obtenido | Estado | Fecha, commit y evidencia |
|---|---|---|---|---|---|---|
| | | | | | Pendiente | |

## Ejemplos reproducibles de automatización

### Ejemplo 1 · De una regla a una aserción en Vitest

**Tipo de prueba:** Unitaria de regla de negocio.  
**Herramienta:** Vitest.  
**Entorno:** Node.js local, desde la raíz del repositorio.

Esta variante de `CP-HU01-03` muestra cómo comparar entradas y salidas en el mismo orden. La ruta de importación corresponde a un archivo ubicado en `tests/modulos-reglas/`. El [archivo de HU-01](../tests/modulos-reglas/hu-01-registrar-pedido.test.js) comprueba cada cantidad por separado. En la variante siguiente, la posición de cada valor booleano identifica la entrada que lo produjo.

```javascript
import { describe, expect, it } from 'vitest';
import { esCantidadValida } from '../../public/shared/pedido-rules.js';

describe('HU-01 · Cantidad por producto', () => {
  it('CP-HU01-03 | CA03 comprueba ambos bordes', () => {
    const cantidades = [0, 1, 10, 11];             // Preparar
    const obtenidos = cantidades.map(esCantidadValida); // Ejecutar
    expect(obtenidos).toEqual([false, true, true, false]); // Comparar
  });
});
```

### Ejemplo 2 · De dos sesiones a una prueba de integración en navegador

**Tipo de prueba:** Interfaz e integración entre caja y cocina.  
**Herramienta:** Playwright.  
**Entorno:** Navegador local conectado a la aplicación del entorno académico, desde la carpeta de laboratorio.

**Estado del ejemplo: preparado para ejecutar en el entorno académico.** Emite un pedido nuevo del día con una hamburguesa con preparación, déjalo pendiente y anota su comprobante completo. Usa cuentas de caja y cocina de ese entorno. Cada repetición necesita otro pedido pendiente porque el clic inicia la preparación.

Desde la raíz del repositorio crea una carpeta de práctica **hermana del clon**. Así Playwright tiene sus propias dependencias. En PowerShell:

```powershell
cd ..
mkdir laboratorio-hamburguesas
cd laboratorio-hamburguesas
npm init -y
npm install -D @playwright/test
npx playwright install chromium
notepad cocina-caja.spec.cjs
```

Pega este archivo completo en el editor y guárdalo:

```javascript
const { test, expect } = require('@playwright/test');

function dato(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error('Falta configurar ' + nombre);
  return valor;
}

async function entrar(pagina, rol, destino) {
  await pagina.goto(new URL('/login/index.html', dato('URL_PRUEBAS')).href);
  await pagina.locator('#identifier').fill(dato(rol + '_USUARIO'));
  await pagina.locator('#password').fill(dato(rol + '_CLAVE'));
  await pagina.locator('#login-form [type="submit"]').click();
  await expect(pagina).toHaveURL(url => url.pathname === destino);
  await expect(pagina.locator('html')).toHaveAttribute('data-auth-ready', 'true');
}

test('INT-HU03-CA07-01 | caja recibe el cambio de cocina', async ({ page: caja, browser }) => {
  // Preparar dos sesiones independientes y seleccionar el pedido del ejercicio.
  const cocina = await browser.newContext();
  try {
    const cocinero = await cocina.newPage();
    await entrar(caja, 'CAJA', '/cajera/registrar-pedido.html');
    await entrar(cocinero, 'COCINA', '/cocina/pedidos.html');
    await caja.goto(new URL('/cajera/consultar-pedidos.html', dato('URL_PRUEBAS')).href);

    const numero = dato('COMPROBANTE');
    await caja.locator('#buscar-comprobante').fill(numero);
    const fila = caja.locator('#pedidos-tbody tr').filter({
      has: caja.getByText(numero, { exact: true })
    });
    await expect(fila).toHaveCount(1);
    await expect(fila.getByText('Pendiente', { exact: true })).toBeVisible();
    const id = await fila.locator('.ver-detalle').getAttribute('data-id');
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('ID de pedido inesperado');

    // Actuar en cocina sobre ese ID. El clic cambia el pedido de prueba.
    const iniciar = cocinero.locator('[data-action="iniciar-todo"][data-pid="' + id + '"]');
    await iniciar.click();

    // Observar en la sesión original de caja, sin recargarla.
    await expect(fila.getByText('En preparación', { exact: true }))
      .toBeVisible({ timeout: 15000 });
  } finally {
    await cocina.close();
  }
});
```

En la misma ventana de PowerShell, introduce los datos del entorno. Usa PowerShell 7 para la entrada oculta con `-MaskInput`. En Windows PowerShell 5.1 puedes cargar las claves con `(Get-Credential -UserName $env:CAJA_USUARIO -Message 'Cuenta de caja').GetNetworkCredential().Password` y su equivalente para cocina.

```powershell
$env:URL_PRUEBAS = Read-Host 'URL completa del entorno académico'
$env:COMPROBANTE = Read-Host 'Serie y número del pedido pendiente'
$env:CAJA_USUARIO = Read-Host 'Usuario de caja'
$env:CAJA_CLAVE = Read-Host 'Clave de caja' -MaskInput
$env:COCINA_USUARIO = Read-Host 'Usuario de cocina'
$env:COCINA_CLAVE = Read-Host 'Clave de cocina' -MaskInput
npx playwright test cocina-caja.spec.cjs --headed --workers=1 --reporter=list
Remove-Item Env:CAJA_CLAVE, Env:COCINA_CLAVE
```

Si termina con `1 passed`, registra el comprobante de prueba, el commit desplegado y el cambio observado de Pendiente a En preparación. Si falla, la línea indicada distingue tres situaciones: acceso al entorno, identificación del pedido y propagación del nuevo estado. Anota en el informe hasta qué paso llegó.

**Cómo adaptarlo al siguiente criterio.** Para HU-08/CA07 prepara un pedido *Listo*, localízalo en ambas sesiones y comprueba primero que la tarjeta existe en cocina. Desde la fila de caja pulsa `.confirmar-entrega`. La aserción final debe comprobar que la tarjeta de **ese pedido** desaparece de cocina. Conserva dos sesiones, cambia la acción y escribe el resultado que exige ese CA.

### Ejemplo 3 · HU-11/CA03 · Probar el código real con Firebase simulado

**Tipo de prueba:** Unitaria sobre el código real.  
**Herramienta:** Vitest con `tests/soporte/firebase-falso.js`.  
**Entorno:** Node.js local, desde la raíz del repositorio.

`crearProducto` está en `public/shared/db.js` y es la misma función que usa la pantalla de productos del administrador. Guarda el producto en Firestore, así que la prueba prepara una base en memoria, llama a la función y lee lo que quedó guardado. Ningún dato llega a Firebase.

```javascript
import { beforeEach, expect, it } from 'vitest';
import { crearProducto } from '../../public/shared/db.js';
import { leer, reiniciarFirebaseFalso } from '../soporte/firebase-falso.js';

beforeEach(() => reiniciarFirebaseFalso());

it('CP-HU11-07 | CA01 y CA03 crea el producto con su tipo y Disponible por defecto', async () => {
  const creado = await crearProducto({ nombre: '  Papas fritas ', precio: '7.5', tipo: 'servicio inmediato' });
  expect(leer('productos', creado.id)).toMatchObject({
    nombre: 'Papas fritas', precio: 7.5, tipo: 'Servicio inmediato', disponible: true
  });
});
```

```powershell
npx vitest run tests/codigo-real/hu-11-gestionar-productos.test.js -t CP-HU11-07
```

Para ver que la prueba depende del código real, cambia temporalmente `disponible: true` por `disponible: false` en `crearProducto` (`public/shared/db.js`), vuelve a ejecutar y observa el FAIL. Después restaura el archivo con `git checkout -- public/shared/db.js`.

### Ejemplo 4 · HU-04/CA01 · Preparar un producto con historial

**Tipo de prueba:** Unitaria de regla de negocio.  
**Herramienta:** Vitest.  
**Entorno:** Node.js local, desde la raíz del repositorio.

El pedido contiene tres hamburguesas y una ya fue repuesta. Quedan dos unidades reclamables. Al solicitar tres, el sistema estaría atendiendo una unidad por segunda vez. El mismo producto sirve para comprobar tanto el cálculo como la decisión.

```javascript
import { expect, it } from 'vitest';
import { unidadesReclamables, cantidadReclamoValida } from '../../public/shared/incidencia-rules.js';

it('CP-HU04-02 | descuenta la reposición anterior', () => {
  const producto = {
    id: 'p1', nombre: 'Hamburguesa', cantidad: 3,
    unidadesRepuestas: 1, unidadesDevueltas: 0
  };

  expect(unidadesReclamables(producto)).toBe(2);
  expect(cantidadReclamoValida(producto, 2)).toBe(true);
  expect(cantidadReclamoValida(producto, 3)).toBe(false);
});
```

```powershell
npm test -- --run tests/modulos-reglas/hu-04-registrar-reposicion.test.js -t CP-HU04-02
```

Una variante para practicar consiste en cambiar las unidades devueltas de cero a uno. Antes de ejecutar, calcular cuántas quedan y escribir el nuevo resultado esperado. El estado del pedido entregado se comprueba por separado en `CP-HU04-01`.

### Ejemplo 5 · HU-14/CA01 y CA02 · Observar el cierre desde caja

**Tipo de prueba:** Interfaz de cierre de sesión.  
**Herramienta:** Playwright.  
**Entorno:** Navegador local conectado a la aplicación del entorno académico, desde la carpeta de laboratorio.

Se necesita la aplicación en el entorno académico y una cuenta de caja habilitada. La evidencia buscada es visible en dos momentos: el botón está disponible con la sesión abierta y, tras un clic, aparece el formulario de ingreso. Este recorrido cubre la pantalla de registro de pedidos. Para completar el CA01 se debe repetir en las demás pantallas protegidas y registrar cada resultado.

Añadir este bloque al final de `cocina-caja.spec.cjs` del ejemplo 2. Reutiliza la función `entrar` y las importaciones de ese archivo. Configurar `URL_PRUEBAS`, `CAJA_USUARIO` y `CAJA_CLAVE` como en ese ejemplo antes de ejecutarlo.

```javascript
test('INT-HU14-CA02-01 | cerrar sesión desde caja', async ({ page }) => {
  await entrar(page, 'CAJA', '/cajera/registrar-pedido.html');
  const cerrar = page.getByRole('button', { name: 'Cerrar Sesión', exact: true });
  await expect(cerrar).toBeVisible();
  await cerrar.click();
  await expect(page).toHaveURL(url => url.pathname === '/login/index.html');
  await expect(page.locator('#identifier')).toBeVisible();
});
```

Desde la carpeta de laboratorio:

```powershell
npx playwright test cocina-caja.spec.cjs --grep INT-HU14-CA02-01 --headed --reporter=list
```

| Caso | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|
| INT-HU14-CA02-01 | Un clic en «Cerrar Sesión» desde caja devuelve al formulario de ingreso. | Pendiente de ejecución en el entorno académico. | Pendiente |

Al ejecutarlo, sustituir el texto pendiente por la ruta y el control observados. Si falla, anotar la primera aserción que falló y conservar la salida. Una redirección correcta con el formulario ausente también merece registrarse. Los ejemplos 3 y 4 explican casos incluidos en las 122 pruebas unitarias. El ejemplo 5 tiene su propio registro de interfaz.

## Documentos y archivos de referencia

- `Documentacion/CASOS_DE_PRUEBA_CA_15_HU.md`: informe para presentar (historias, CA, casos, datos y resultados).
- `Documentacion/ANEXO_AUDITORIA_PRUEBAS.md`: respaldo técnico (evidencia, casos eliminados, diferencias entre documentación y código, observaciones).
- `Documentacion/GUIA_EJECUCION_PRUEBAS_UNITARIAS.md`: comandos y explicación.
- `tests/codigo-real/hu-XX-*.test.js`: pruebas unitarias sobre el código real de la aplicación.
- `tests/modulos-reglas/hu-XX-*.test.js`: pruebas unitarias sobre los módulos de reglas.
- `tests/soporte/`: Firebase simulado y sustitutos del navegador para las pruebas.
- `public/shared/*-rules.js`: reglas de negocio que importan las pruebas.
- `Documentacion/evidencias/unitarias/`: registro de la última ejecución (`ejecucion.md`), salida de consola (`vitest-salida.log`) y reporte JSON (`vitest-resultados.json`).

## Registrar una nueva ejecución como evidencia

Cada vez que cambien las pruebas o los módulos, se vuelve a generar la evidencia y se actualiza `ejecucion.md` con la fecha, el commit (`git rev-parse --short HEAD`), las versiones (`node -v`, `npm -v`) y los totales del JSON:

```powershell
npx vitest run --reporter=verbose --reporter=json --outputFile.json=Documentacion/evidencias/unitarias/vitest-resultados.json > Documentacion/evidencias/unitarias/vitest-salida.log
```

El resultado obtenido de cada caso en el informe se escribe después de revisar ese reporte, nunca antes de ejecutar.
