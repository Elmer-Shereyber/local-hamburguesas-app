import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Las páginas importan Firebase desde la CDN de Google. En las pruebas, esos
// imports se redirigen a un Firebase falso en memoria, de modo que Vitest
// ejecuta el código real de public/shared/ sin conectarse a Firebase.
const firebaseFalso = fileURLToPath(new URL('./tests/soporte/firebase-falso.js', import.meta.url));
const cdn = 'https://www.gstatic.com/firebasejs/10.10.0/';

export default defineConfig({
  resolve: {
    alias: [
      { find: `${cdn}firebase-app.js`, replacement: firebaseFalso },
      { find: `${cdn}firebase-auth.js`, replacement: firebaseFalso },
      { find: `${cdn}firebase-firestore.js`, replacement: firebaseFalso }
    ]
  },
  test: {
    setupFiles: ['./tests/soporte/navegador-falso.js']
  }
});
