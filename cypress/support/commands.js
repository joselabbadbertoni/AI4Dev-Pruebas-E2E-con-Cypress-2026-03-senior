/**
 * Comandos personalizados para el tablero del proceso de contratación.
 *
 * Selectores: se usan exclusivamente hooks de prueba estables (data-testid /
 * data-stage-name) y texto visible del usuario. No se usan clases CSS ni ids
 * autogenerados.
 */

// Localiza una columna (fase) del tablero por su nombre de fase.
Cypress.Commands.add('columnByPhase', (phase) =>
  cy.get(`[data-testid="stage-column"][data-stage-name="${phase}"]`)
);

// Localiza la tarjeta de un candidato por su nombre visible.
Cypress.Commands.add('candidateCard', (name) =>
  cy.contains('[data-testid="candidate-card"]', name)
);

/**
 * Simula que el reclutador mueve la tarjeta de un candidato entre columnas.
 *
 * react-beautiful-dnd no reacciona a eventos de ratón sintéticos simples, pero
 * sí soporta arrastre por teclado: Espacio levanta la tarjeta, las flechas
 * izquierda/derecha la mueven entre columnas y Espacio la suelta. Es la técnica
 * recomendada por la propia librería para pruebas.
 */
Cypress.Commands.add('moveCandidateAcrossColumns', (name, { right = 0, left = 0 } = {}) => {
  const SETTLE = 350; // ms para que rbd procese cada paso (usa requestAnimationFrame)

  // Levantar la tarjeta.
  cy.candidateCard(name).focus().trigger('keydown', { keyCode: 32, which: 32, force: true });
  cy.wait(SETTLE);

  // Mover a la derecha / izquierda entre columnas. El handle conserva el foco
  // durante el arrastre, por eso operamos sobre cy.focused().
  Cypress._.times(right, () => {
    cy.focused().trigger('keydown', { keyCode: 39, which: 39, force: true });
    cy.wait(SETTLE);
  });
  Cypress._.times(left, () => {
    cy.focused().trigger('keydown', { keyCode: 37, which: 37, force: true });
    cy.wait(SETTLE);
  });

  // Soltar la tarjeta.
  cy.focused().trigger('keydown', { keyCode: 32, which: 32, force: true });
  cy.wait(SETTLE);
});
