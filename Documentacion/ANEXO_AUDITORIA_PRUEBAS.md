# Anexo de auditoría de las pruebas · Local Hamburguesas App

Respaldo técnico de [`CASOS_DE_PRUEBA_CA_15_HU.md`](CASOS_DE_PRUEBA_CA_15_HU.md). Aquí se registra cómo se obtuvieron los resultados, qué se descartó y qué diferencias se encontraron entre la documentación y el código.

## Herramienta, entorno y evidencia

| Aspecto | Valor |
|---|---|
| Herramienta | Vitest 5.1.2 |
| Entorno | Node.js local, rama `pruebas-unitarias`, sin navegador ni conexión a Firebase |
| Código de la aplicación | `public/` idéntico a `main` (commit `4ca2a77`), salvo los módulos `*-rules.js` agregados |
| Registro de la ejecución | [`evidencias/unitarias/ejecucion.md`](evidencias/unitarias/ejecucion.md) |
| Salida de consola | [`evidencias/unitarias/vitest-salida.log`](evidencias/unitarias/vitest-salida.log) |
| Reporte JSON | [`evidencias/unitarias/vitest-resultados.json`](evidencias/unitarias/vitest-resultados.json) |
| Verificación de que las pruebas detectan fallos | [`evidencias/unitarias/verificacion-mutaciones.md`](evidencias/unitarias/verificacion-mutaciones.md) |

Cada fila con estado PASS del informe corresponde a un caso con estado `passed` en el reporte JSON (122 de 122, comprobado por ID).

## Cómo se prueba el código de la aplicación

Las páginas importan Firebase desde la CDN de Google. Durante las pruebas, `vitest.config.js` redirige esos imports a `tests/soporte/firebase-falso.js`, una base de datos en memoria; `tests/soporte/navegador-falso.js` sustituye `sessionStorage` y `window.location`. Así, `tests/codigo-real/` ejecuta las funciones reales de `utils.js`, `db.js` y `auth.js` sin conectarse a Firebase. Estas pruebas verifican la lógica de cada función, no la conexión con Firebase ni sus reglas de seguridad.

## Reglas replicadas y código original

Los casos de `tests/modulos-reglas/` importan `public/shared/*-rules.js`. La aplicación publicada no importa esos módulos: cada pantalla aplica su propia versión. Los 74 casos conservados se compararon manualmente con el código de `main` y se comportan igual.

| Historia | Código original de la regla en la aplicación |
|---|---|
| HU-01 | `public/cajera/registrar-pedido.js` (reglas dentro de los listeners del DOM) |
| HU-02 | `public/cajera/emitir-comprobante.js` y `public/shared/db.js` (`incrementCorrelativo`, `registrarPedido`) |
| HU-03 | `public/cajera/consultar-pedidos.js` y `public/shared/db.js` |
| HU-04 | `public/cajera/consultar-pedidos.js` (modal de reposición) y `public/shared/db.js` (`registrarReposicion`) |
| HU-05 | `public/cajera/consultar-pedidos.js` (modal de devolución) y `public/shared/db.js` (`solicitarDevolucion`) |
| HU-06 | `public/admin/devoluciones.js`, `public/admin/nota-credito.js` y `public/shared/db.js` (`procesarDevolucion`) |
| HU-07 | `public/cocina/disponibilidad.js` y `public/shared/db.js` (`updateProductoDisponibilidad`) |
| HU-08 | `public/shared/db.js` (`onPedidosCocina`) y `public/cocina/pedidos.js` |
| HU-09 | `public/cocina/pedidos.js` y `public/shared/db.js` (`updatePedidoProductos`) |
| HU-10 | `public/admin/usuarios.js` y `public/shared/db.js` (`crearCuentaOperativa`, `eliminarCuentaOperativa`) |
| HU-11 | `public/shared/db.js` (`crearProducto`, `actualizarProducto`, `eliminarProducto`), `public/shared/utils.js` (`normalizarTipo`) y `public/admin/productos.js` |
| HU-12 | `public/admin/reportes.js` |
| HU-13 | `public/shared/auth.js` (`login`, `requireAuth`) y `public/login/login.js` |
| HU-14 | Es el mismo código: `public/shared/auth.js` (`logout`). |
| HU-15 | `public/login/login.js` |

## Casos sobre el código de la aplicación por CA

| Historia | CA | Casos |
|---|---|---|
| HU-02 | CA10 | CP-HU02-12 |
| HU-02 | CA12 | CP-HU02-11 |
| HU-03 | CA03 | CP-HU03-12 |
| HU-03 | CA05 | CP-HU03-11 |
| HU-03 | CA08 | CP-HU03-13 |
| HU-04 | CA06 | CP-HU04-08 |
| HU-04 | CA07 | CP-HU04-08 |
| HU-04 | CA09 | CP-HU04-10 |
| HU-04 | CA10 | CP-HU04-09 |
| HU-05 | CA07 | CP-HU05-08 |
| HU-05 | CA08 | CP-HU05-09 |
| HU-05 | CA10 | CP-HU05-10 |
| HU-06 | CA06 | CP-HU06-07 |
| HU-06 | CA07 | CP-HU06-11 |
| HU-06 | CA08 | CP-HU06-12 |
| HU-06 | CA10 | CP-HU06-10 |
| HU-06 | CA11 | CP-HU06-08, CP-HU06-09 |
| HU-07 | CA02 | CP-HU07-03 |
| HU-07 | CA04 | CP-HU07-04 |
| HU-08 | CA01 | CP-HU08-04 |
| HU-08 | CA03 | CP-HU08-05 |
| HU-08 | CA04 | CP-HU08-06 |
| HU-08 | CA09 | CP-HU08-04 |
| HU-09 | CA06 | CP-HU09-07 |
| HU-10 | CA01 | CP-HU10-07, CP-HU10-08 |
| HU-10 | CA03 | CP-HU10-09, CP-HU10-10 |
| HU-10 | CA04 | CP-HU10-11 |
| HU-10 | CA05 | CP-HU10-12 |
| HU-10 | CA06 | CP-HU10-13 |
| HU-11 | CA01 | CP-HU11-06, CP-HU11-07, CP-HU11-13 |
| HU-11 | CA02 | CP-HU11-08 |
| HU-11 | CA03 | CP-HU11-07 |
| HU-11 | CA04 | CP-HU11-09, CP-HU11-10 |
| HU-11 | CA05 | CP-HU11-11 |
| HU-11 | CA08 | CP-HU11-12 |
| HU-12 | CA01 | CP-HU12-05 |
| HU-12 | CA07 | CP-HU12-06 |
| HU-13 | CA01 | CP-HU13-14 |
| HU-13 | CA02 | CP-HU13-09 |
| HU-13 | CA03 | CP-HU13-10 |
| HU-13 | CA04 | CP-HU13-11 |
| HU-13 | CA05 | CP-HU13-12 |
| HU-13 | CA06 | CP-HU13-13 |
| HU-13 | CA08 | CP-HU13-15 |
| HU-14 | CA02 | CP-HU14-03 |

Algunos criterios se cubren con un caso de otra historia porque la regla es compartida: HU-04/CA08 con CP-HU08-02 y CP-HU08-05, HU-04/CA11 con CP-HU03-08, HU-05/CA02 con CP-HU04-03 y CP-HU04-04, HU-09/CA06 con CP-HU03-04 y CP-HU03-11.

## Casos eliminados

Los siguientes casos sobre módulos de reglas se eliminaron el 2026-12-03 porque su resultado esperado no coincidía con el código de `main` (commit `4ca2a77`), verificado archivo por archivo. Se conserva la diferencia como registro.

| Ref. | Caso eliminado | Lo que esperaba la prueba | Lo que hace el código de `main` | Ubicación en `main` |
|---|---|---|---|---|
| D-01 | CP-HU01-05 | Redondea el total a 2 decimales al calcularlo (S/ 34.51). | Guarda el total sin redondear (34.505) y solo lo redondea al mostrarlo. | `public/cajera/registrar-pedido.js` (cálculo del carrito y `pedidoDraft.total`) |
| D-02 | CP-HU01-07 | Rechaza un pago híbrido con un solo medio aunque la suma sea exacta. | Solo exige que la suma sea igual al total; acepta un único medio. | `public/cajera/registrar-pedido.js` (`validarFormulario`) |
| D-03 | CP-HU02-08 | Exige domicilio fiscal para emitir factura. | Exige RUC de 11 dígitos y razón social; no revisa el domicilio. | `public/cajera/emitir-comprobante.js` (`validarFormulario`) |
| D-04 | CP-HU07-02 | Comprueba que no se modifique el objeto original del producto. | Actualiza la disponibilidad directamente en Firestore; no hay objeto equivalente. | `public/shared/db.js` (`updateProductoDisponibilidad`) |
| D-05 | CP-HU08-03 | Ordena los pedidos en preparación por `fechaTomado`. | Ordena por `fechaRegistro` dentro de cada grupo. | `public/shared/db.js` (`onPedidosCocina`) |
| D-06 | CP-HU11-02 | Rechaza un tipo de producto desconocido. | Normaliza cualquier tipo: si no reconoce «servicio» o «inmediato», lo guarda como «Con preparación». | `public/shared/db.js` (`crearProducto`) y `public/shared/utils.js` (`normalizarTipo`) |
| D-07 | CP-HU11-03 | Detecta duplicados ignorando también los espacios internos repetidos. | Solo aplica `trim()` y minúsculas; «Hamburguesa  Royal» y «Hamburguesa Royal» se consideran distintos. | `public/shared/db.js` (`crearProducto`, `actualizarProducto`) |
| D-08 | CP-HU11-05 | Rechaza cualquier tipo distinto de los dos definidos. | Normaliza el tipo recibido (igual que D-06). | `public/shared/utils.js` (`normalizarTipo`) |
| D-09 | CP-HU12-03 | Excluye los productos de reposición de las ventas por producto. | Suma los productos de las reposiciones a su precio en las ventas por producto, aunque el pedido de reposición tenga total S/ 0.00. | `public/admin/reportes.js` (agrupación `ventasPorProductoMap`) |
| D-10 | CP-HU13-07 | Mantiene la sesión mientras el token registrado coincide. | No existe token de sesión; la sesión depende de Firebase Authentication y `sessionStorage`. | `public/shared/auth.js` |
| D-11 | CP-HU13-08 | Invalida la sesión anterior cuando cambia el token. | No existe ese mecanismo: no se cierra la sesión de otro dispositivo. | `public/shared/auth.js` |
| D-12 | CP-HU14-01 | Una sesión sin token deja de ser válida. | El cierre usa `signOut` de Firebase y limpia `sessionStorage`. | `public/shared/auth.js` (`logout`, `requireAuth`) |
| D-13 | CP-HU14-02 | Cerrar una cuenta no invalida el token de otra. | No hay tokens; cada navegador mantiene su propia sesión de Firebase. | `public/shared/auth.js` |
| D-14 | CP-HU15-02 | No ofrece recuperación a `cajera01@burger.local`. | Muestra «¿Olvidaste tu contraseña?» con cualquier identificador que contenga `@`, incluido `@burger.local`. | `public/login/login.js` |

Casos afectados en el informe: en HU-13, CP-HU13-07 y CP-HU13-08 probaban un token de sesión inexistente en `main`, por lo que la sesión única (HU-13/CA09) no está implementada. En HU-14, CP-HU14-01 y CP-HU14-02 usaban el mismo token; confirmar HU-14/CA04 y CA05 requiere una prueba en el navegador.

## Diferencias entre la documentación y el código

Se registran sin corregir el producto. Las pruebas siguen el comportamiento implementado hasta que el equipo decida.

| Ref. | HU / CA | Documentación | Código de `main` |
|---|---|---|---|
| DC-01 | HU-05 / CA05 y CA06 | El teléfono debe tener 9 dígitos numéricos. | Además exige que empiece en 9 (`public/cajera/consultar-pedidos.js`). Los casos CP-HU05-04 y CP-HU05-06 siguen al código. |
| DC-02 | HU-11 / CA02 | El nombre único ignora mayúsculas y espacios de más. | Ignora los espacios al inicio y al final, pero no los repetidos en medio (ver D-07). |
| DC-03 | HU-12 / CA04 y CA06 | Las reposiciones sin costo no incrementan las ventas. | El total de ventas no las incluye, pero las ventas por producto sí suman sus unidades y montos (ver D-09). |
| DC-04 | HU-15 / CA01 y CA07 | La recuperación de contraseña solo está disponible para el administrador. | La opción aparece con cualquier identificador que contenga `@` (ver D-14). |
| DC-05 | HU-13 / CA09 y HU-15 / CA06 | Una cuenta solo puede tener una sesión activa; la sesión anterior se cierra. | No hay control de sesión única (ver D-10 y D-11). |

## Observaciones adicionales

| Ref. | Observación |
|---|---|
| OBS-01 | `crearCuentaOperativa` (`public/shared/db.js`) guarda la contraseña de cajera y cocina en texto plano en Firestore (campo `password`). No contradice ningún CA, pero es un riesgo de seguridad. |
| OBS-02 | `numeroALetras` (`public/shared/utils.js`) escribe 21 como «VEINTE Y UN» y 25 como «VEINTE Y CINCO», en lugar de «VEINTIÚN» y «VEINTICINCO» (ejecutado con Node el 2026-12-03). HU-02/CA10 no fija la redacción, por lo que no se agregó un caso. |

## Trazabilidad entre informe y código de prueba

Cada caso usa el mismo identificador en el informe y en Vitest. Por ejemplo, `CP-HU01-03` está en `tests/modulos-reglas/hu-01-registrar-pedido.test.js` y `CP-HU11-07` en `tests/codigo-real/hu-11-gestionar-productos.test.js`. Los casos `INT-` están descritos en `GUIA_EJECUCION_PRUEBAS_UNITARIAS.md`.
