const { defineConfig } = require('cypress');
const { execSync } = require('child_process');
const path = require('path');

const backendDir = path.join(__dirname, 'backend');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.js',

    // --- Diagnóstico de fallos (equivalente Cypress a trace on-first-retry) ---
    // Reintenta 1 vez en modo run para tolerar flakiness puntual, sin ocultar
    // fallos reales. Video y screenshots se guardan automáticamente en fallo.
    retries: { runMode: 1, openMode: 0 },
    video: true,
    screenshotOnRunFailure: true,

    setupNodeEvents(on) {
      on('task', {
        // Reset + seed determinista del backend -> independencia entre tests.
        'db:reset'() {
          execSync('npx ts-node --transpile-only prisma/e2e-reset-seed.ts', {
            cwd: backendDir,
            stdio: 'inherit',
          });
          return null;
        },
      });
    },
  },
});
