# Verificación: las pruebas sobre el código real detectan fallos

Para comprobar que las pruebas de `tests/codigo-real/` no pasan siempre, se alteró temporalmente una línea del código real de la aplicación, se ejecutó `npx vitest run tests/codigo-real` y se restauró el archivo con `git checkout`. Fecha: 2026-12-03, commit base `73f5abf` (mismo código de `public/` que `c2adf57`). Después de cada alteración, `git status public` quedó sin cambios.

| # | Archivo alterado | Cambio introducido | Resultado | Casos que fallaron |
|---:|---|---|---|---|
| 1 | `public/shared/utils.js` | `calculateOrderState` devuelve «Pendiente» cuando todos los productos están listos | 2 FAIL · 46 PASS | CP-HU03-11, CP-HU09-07 |
| 2 | `public/shared/db.js` | `incrementCorrelativo` suma 2 en lugar de 1 | 1 FAIL · 47 PASS | CP-HU02-11 |
| 3 | `public/shared/db.js` | `onPedidosCocina` coloca las reposiciones junto con los pendientes normales | 1 FAIL · 47 PASS | CP-HU08-05 |
| 4 | `public/shared/db.js` | `crearProducto` crea el producto como no disponible | 1 FAIL · 47 PASS | CP-HU11-07 |
| 5 | `public/shared/db.js` | `crearCuentaOperativa` acepta espacios y usuarios de 3 caracteres | 1 FAIL · 47 PASS | CP-HU10-09 |
| 6 | `public/shared/auth.js` | `login` responde «Contraseña incorrecta.» en lugar del mensaje genérico | 1 FAIL · 47 PASS | CP-HU13-11 |
| 7 | `public/shared/db.js` | `procesarDevolucion` clasifica toda devolución como total (06) | 1 FAIL · 47 PASS | CP-HU06-09 |
| 8 | `public/shared/db.js` | `registrarReposicion` guarda la modalidad de pago aunque no haya cobro | 1 FAIL · 47 PASS | CP-HU04-08 |

En los 8 casos la prueba correspondiente falló y las demás siguieron pasando. Esto muestra que las pruebas dependen del comportamiento real de esas funciones.
