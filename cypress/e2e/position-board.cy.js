/**
 * Pruebas E2E — Interfaz "Position" (tablero del proceso de contratación).
 * Implementa los escenarios validados en JALY-PruebsE2E/Tests.md.
 *
 * Independencia: antes de cada test se re-siembra la base de datos al estado
 * conocido (cy.task('db:reset')), de modo que cada prueba corre aislada y en
 * cualquier orden.
 */

const API = 'http://localhost:3010';
const POSITION_TITLE = 'Senior Full-Stack Engineer';
const PHASES = ['Initial Screening', 'Technical Interview', 'Manager Interview'];

/** Abre el tablero de la posición sembrada y espera a que cargue. */
function visitPositionBoard() {
  cy.request(`${API}/positions`).then((res) => {
    const position = res.body.find((p) => p.title === POSITION_TITLE);
    expect(position, `posición "${POSITION_TITLE}" sembrada`).to.exist;
    cy.wrap(position.id).as('positionId');
    cy.visit(`/positions/${position.id}`);
  });
  // El tablero está listo cuando su título es visible.
  cy.findByRole('heading', { name: POSITION_TITLE }).should('be.visible');
}

describe('Tablero del proceso de contratación de una posición', () => {
  beforeEach(() => {
    cy.task('db:reset');
  });

  // ---------------------------------------------------------------------------
  // Carga de la página de Position
  // ---------------------------------------------------------------------------

  it('El reclutador identifica la posición que está gestionando', () => {
    visitPositionBoard();

    cy.findByRole('heading', { name: POSITION_TITLE }).should('be.visible');
  });

  it('El reclutador visualiza todas las fases del proceso de contratación', () => {
    visitPositionBoard();

    // Una columna por cada fase, en el orden esperado.
    cy.get('[data-testid="stage-column"]').should('have.length', PHASES.length);
    cy.get('[data-testid="stage-column"]').each(($col, index) => {
      cy.wrap($col).should('have.attr', 'data-stage-name', PHASES[index]);
    });
  });

  it('Cada candidato se muestra en la fase en la que se encuentra', () => {
    visitPositionBoard();

    const expected = [
      { candidate: 'Carlos García', phase: 'Initial Screening' },
      { candidate: 'John Doe', phase: 'Technical Interview' },
      { candidate: 'Jane Smith', phase: 'Technical Interview' },
    ];

    expected.forEach(({ candidate, phase }) => {
      cy.columnByPhase(phase).within(() => {
        cy.contains('[data-testid="candidate-card"]', candidate).should('exist');
      });
    });
  });

  // ---------------------------------------------------------------------------
  // Cambio de fase de un candidato
  // ---------------------------------------------------------------------------

  it('El reclutador avanza a un candidato a la siguiente fase del proceso', () => {
    visitPositionBoard();

    // Estado inicial: Carlos García está en "Initial Screening".
    cy.columnByPhase('Initial Screening').within(() => {
      cy.contains('[data-testid="candidate-card"]', 'Carlos García').should('exist');
    });

    // El reclutador mueve a Carlos García a "Technical Interview" (columna contigua).
    cy.moveCandidateAcrossColumns('Carlos García', { right: 1 });

    // La tarjeta aparece ahora en "Technical Interview"...
    cy.columnByPhase('Technical Interview').within(() => {
      cy.contains('[data-testid="candidate-card"]', 'Carlos García').should('exist');
    });
    // ...y ya no aparece en "Initial Screening".
    cy.columnByPhase('Initial Screening').within(() => {
      cy.contains('[data-testid="candidate-card"]', 'Carlos García').should('not.exist');
    });
  });

  it('El cambio de fase de un candidato queda registrado de forma permanente', () => {
    // Fase destino ("Technical Interview") y su id, para verificar la llamada al backend.
    cy.request(`${API}/positions/1/interviewFlow`).then((res) => {
      const steps = res.body.interviewFlow.interviewFlow.interviewSteps;
      const technicalStep = steps.find((s) => s.name === 'Technical Interview');
      cy.wrap(technicalStep.id).as('technicalStepId');
    });

    visitPositionBoard();

    cy.intercept('PUT', '**/candidates/*').as('updateStage');

    // El reclutador mueve a Carlos García a "Technical Interview".
    cy.moveCandidateAcrossColumns('Carlos García', { right: 1 });

    // El backend recibe la actualización de fase (PUT /candidates/:id) correcta.
    cy.get('@technicalStepId').then((technicalStepId) => {
      cy.wait('@updateStage').then(({ request, response }) => {
        expect(response.statusCode).to.eq(200);
        expect(request.body.currentInterviewStep).to.eq(technicalStepId);
        expect(request.body.applicationId).to.be.a('number');
      });
    });

    // Persistencia real: al recargar el tablero, Carlos continúa en la nueva fase.
    cy.reload();
    cy.findByRole('heading', { name: POSITION_TITLE }).should('be.visible');
    cy.columnByPhase('Technical Interview').within(() => {
      cy.contains('[data-testid="candidate-card"]', 'Carlos García').should('exist');
    });
  });
});
