# Registro de ejecución de pruebas unitarias

| Campo | Valor |
|---|---|
| Fecha y hora | 2026-12-03 10:12:48 -0500 |
| Rama | `pruebas-unitarias` |
| Commit probado | `b19b377` |
| Entorno | Local (contenedor Linux), sin navegador ni Firebase |
| Node.js | v22.23.5 |
| npm | 10.9.9 |
| Vitest | vitest/5.1.2 linux-x64 node-v22.23.5 |
| Comando | `npx vitest run --reporter=verbose --reporter=json --outputFile.json=Documentacion/evidencias/unitarias/vitest-resultados.json` |
| Salida en consola | [vitest-salida.log](vitest-salida.log) |
| Reporte JSON | [vitest-resultados.json](vitest-resultados.json) |

## Resultado de la ejecución

| Indicador | Valor |
|---|---:|
| Archivos de prueba | 15 |
| Casos ejecutados | 88 |
| PASS | 88 |
| FAIL | 0 |
| Omitidos | 0 |

Los valores provienen de `vitest-resultados.json` (`numTotalTests`, `numPassedTests`, `numFailedTests`, `numPendingTests`).

## Alcance de esta evidencia

Las pruebas importan los módulos `public/shared/*-rules.js` de esta rama. La aplicación publicada (rama `main`, commit `4ca2a77`) no importa esos módulos, por lo que esta ejecución **no** es evidencia del comportamiento del código desplegado. Ver la sección «Correspondencia con el código desplegado» en `CASOS_DE_PRUEBA_CA_15_HU.md`.

Para repetir la ejecución en Windows (PowerShell), desde la raíz del repositorio:

```powershell
node -v; npm -v
npm ci
npx vitest run --reporter=verbose --reporter=json --outputFile.json=Documentacion/evidencias/unitarias/vitest-resultados.json
```
