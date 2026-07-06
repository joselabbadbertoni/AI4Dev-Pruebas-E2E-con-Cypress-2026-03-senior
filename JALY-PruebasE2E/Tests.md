# Pruebas E2E — Interfaz "Position" (Tablero del proceso de contratación)

> Especificación en **Gherkin** para validación **antes** de implementar en Cypress.
> El lenguaje de los escenarios es de **negocio** (no técnico): describe *qué* observa y *qué* hace el
> reclutador, no *cómo* interactúa con la UI ni con qué endpoint. Los detalles técnicos viven en la
> sección [Notas de implementación](#notas-de-implementación), separados de la especificación.

---

## Contexto del dominio (lo que entendí de la aplicación)

La aplicación es un **ATS** (sistema de seguimiento de candidatos) de la empresa **LTI**. La interfaz
"Position" (`/positions/:id`) es un **tablero tipo Kanban** de un proceso de contratación:

- El **título de la posición** encabeza el tablero (p. ej. *Senior Full-Stack Engineer*).
- Cada **columna** es una **fase** del proceso de contratación (una etapa de entrevista).
- Cada **tarjeta** es un **candidato**, ubicado en la columna de la fase en la que se encuentra.
- El reclutador **mueve** una tarjeta de una columna a otra para **avanzar (o retroceder) la fase**
  del candidato; ese cambio queda **registrado de forma permanente** en el sistema.

**Datos semilla** usados como base realista de las pruebas (posición *Senior Full-Stack Engineer*):

| Candidato      | Fase actual         |
|----------------|---------------------|
| Carlos García  | Initial Screening   |
| John Doe       | Technical Interview |
| Jane Smith     | Technical Interview |

Fases del proceso (en orden): **Initial Screening → Technical Interview → Manager Interview**.

---

## Feature

```gherkin
# language: es
Característica: Tablero del proceso de contratación de una posición
  Como reclutador
  Quiero visualizar y gestionar a los candidatos de una posición según su fase
  Para dar seguimiento al proceso de contratación y hacer avanzar a los candidatos

  Antecedentes:
    Dado que existe la posición "Senior Full-Stack Engineer" con su proceso de contratación definido
    Y que la posición tiene candidatos ubicados en distintas fases del proceso

  # --- Carga de la página de Position ---

  Escenario: El reclutador identifica la posición que está gestionando
    Cuando el reclutador consulta el proceso de contratación de la posición
    Entonces se muestra "Senior Full-Stack Engineer" como título del tablero

  Escenario: El reclutador visualiza todas las fases del proceso de contratación
    Cuando el reclutador consulta el proceso de contratación de la posición
    Entonces se muestra una columna por cada fase del proceso, en este orden:
      | Fase                |
      | Initial Screening   |
      | Technical Interview |
      | Manager Interview   |

  Esquema del escenario: Cada candidato se muestra en la fase en la que se encuentra
    Cuando el reclutador consulta el proceso de contratación de la posición
    Entonces el candidato "<candidato>" se muestra en la fase "<fase>"

    Ejemplos:
      | candidato     | fase                |
      | Carlos García | Initial Screening   |
      | John Doe      | Technical Interview |
      | Jane Smith    | Technical Interview |

  # --- Cambio de fase de un candidato ---

  Escenario: El reclutador avanza a un candidato a la siguiente fase del proceso
    Dado que el candidato "Carlos García" se encuentra en la fase "Initial Screening"
    Cuando el reclutador mueve a "Carlos García" a la fase "Technical Interview"
    Entonces "Carlos García" se muestra en la fase "Technical Interview"
    Y "Carlos García" deja de mostrarse en la fase "Initial Screening"

  Escenario: El cambio de fase de un candidato queda registrado de forma permanente
    Dado que el reclutador movió a "Carlos García" a la fase "Technical Interview"
    Cuando el reclutador vuelve a consultar el proceso de contratación de la posición
    Entonces "Carlos García" continúa en la fase "Technical Interview"
```

---

## Trazabilidad con los requisitos solicitados

| Requisito solicitado                                                        | Escenario que lo cubre                                                        |
|----------------------------------------------------------------------------|------------------------------------------------------------------------------|
| El título de la posición se muestra correctamente                          | *El reclutador identifica la posición que está gestionando*                   |
| Se muestran las columnas de cada fase del proceso                          | *El reclutador visualiza todas las fases del proceso de contratación*         |
| Las tarjetas están en la columna correcta según su fase                    | *Cada candidato se muestra en la fase en la que se encuentra* (Esquema)       |
| Simular arrastre de una tarjeta y verificar que se mueve de columna        | *El reclutador avanza a un candidato a la siguiente fase del proceso*         |
| La fase se actualiza en el backend (PUT /candidate/:id)                    | *El cambio de fase de un candidato queda registrado de forma permanente*      |

---

## Notas de implementación (NO forman parte de la especificación de negocio)

Estos detalles guiarán la fase de implementación en Cypress una vez valides el Gherkin.

### 1. Selectores accesibles (obligatorio)
Se usarán, en este orden de preferencia: **`getByRole` / `findByRole`, `getByLabelText`, `getByTestId`**.
**No** se usarán selectores de clase CSS ni IDs autogenerados.
- El título del tablero es un encabezado → `role="heading"`.
- Las columnas y tarjetas actuales **no exponen roles ni `data-testid`**. Para tener selectores estables
  se propone **añadir atributos `data-testid`** a los componentes durante la implementación:
  - `StageColumn` → `data-testid="stage-column"` + `data-stage-name="<fase>"`.
  - `CandidateCard` → `data-testid="candidate-card"` + `data-candidate-name="<nombre>"`.

  Esto se te confirmará antes de tocar el código de la aplicación.

### 2. Verificación del backend en el cambio de fase
El escenario "queda registrado de forma permanente" se validará de dos formas complementarias:
- **Interceptando la llamada** `PUT /candidates/:id` (`cy.intercept`) y comprobando que se envía con el
  `applicationId` y el `currentInterviewStep` (id de la fase destino) correctos.
- **Recargando** el tablero y verificando que el candidato permanece en la nueva fase (persistencia real).

> ⚠️ **Aclaración importante:** el endpoint real de la aplicación es **`PUT /candidates/:id`** (en plural),
> no `PUT /candidate/:id` (en singular) como figura en el enunciado. La UI en `PositionDetails.js`
> llama a `http://localhost:3010/candidates/:id`. La prueba se hará contra el endpoint real.

### 3. Simulación del arrastrar y soltar (drag & drop)
La aplicación usa **`react-beautiful-dnd`**, que **no** responde a eventos nativos de mouse simples. La
simulación del arrastre requerirá una técnica específica (secuencia de eventos de teclado/`pointer` que
la librería reconoce, o un plugin de dnd para Cypress). Es el punto de mayor riesgo técnico y se abordará
con cuidado en la implementación.

### 4. Datos de prueba e independencia
- Cada prueba debe ejecutarse **aislada y en cualquier orden**: se restaurará el estado del backend
  (re-`seed` de la base de datos) antes de cada ejecución para que el tablero parta siempre del estado
  conocido de la tabla de datos semilla.
- Para datos adicionales realistas se podrá usar **`@faker-js/faker`** mediante fixtures/factories.

### 5. Diagnóstico de fallos y CI/CD (equivalencias Cypress)
Las buenas prácticas indicadas están redactadas para **Playwright**; como este proyecto usa **Cypress**,
se aplicarán sus equivalentes:

| Buena práctica (Playwright)                    | Equivalente en Cypress                                                        |
|------------------------------------------------|------------------------------------------------------------------------------|
| `trace: 'on-first-retry'`                      | `retries` + **video** y **screenshots automáticos** en fallo                 |
| `--shard 1/4`                                  | **paralelización** (`cypress run --parallel`) o *split* de specs en la matriz |
| Cache de `~/.cache/ms-playwright`              | Cache de `~/.cache/Cypress` en GitHub Actions                                |
| GitHub Actions                                 | `cypress-io/github-action` en el workflow de CI                              |

### 6. Verificación de estabilidad
En la implementación, **cada prueba deberá pasar 3 veces seguidas**; si alguna falla, se corregirá y se
volverá a ejecutar hasta lograr 3 ejecuciones consecutivas en verde.
```
```

---

## ✅ Para validar antes de implementar

1. ¿La descripción del dominio refleja lo que quieres probar?
2. ¿Los nombres de fases y candidatos (datos semilla) son los correctos para las pruebas?
3. ¿Estás de acuerdo con añadir `data-testid` a `StageColumn` y `CandidateCard` para selectores estables?
4. ¿Confirmas que probemos contra el endpoint real `PUT /candidates/:id` (plural)?

Cuando me confirmes este `.md`, procedo con la implementación en Cypress.
