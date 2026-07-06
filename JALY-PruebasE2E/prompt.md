# Registro de prompts — Pruebas E2E con Cypress

Cada prompt enviado se agrega automáticamente aquí mediante un hook `UserPromptSubmit`.

---
### 2026-07-05 20:38:50

El objetivo de esta sesi├│n es que podamos crear pruebas E2E con Cypress para la interfaz "Position"

Me pidieron espec├¡ficamente lo siguiente:

"ebes crear pruebas E2E para verificar los siguientes escenarios:

Carga de la P├ígina de Position:

Verifica que el t├¡tulo de la posici├│n se muestra correctamente.

Verifica que se muestran las columnas correspondientes a cada fase del proceso de contrataci├│n.

Verifica que las tarjetas de los candidatos se muestran en la columna correcta seg├║n su fase actual.

Cambio de Fase de un Candidato:

Simula el arrastre de una tarjeta de candidato de una columna a otra.

Verifica que la tarjeta del candidato se mueve a la nueva columna.

Verifica que la fase del candidato se actualiza correctamente en el backend mediante el endpoint PUT /candidate/:id."

Lo primero que quiero saber es si tienes suficiente contexto de lo que estamos hablando. Por favor, analiza la aplicaci├│n que tenemos en la carpeta ┬┐Entiendes de qu├⌐ se trata y lo que queremos probar? Si es as├¡, quiero que crees un archivo llamado "Tests.md" que contenga las pruebas que me solicitan, pero descritas en formato Gherkin, para yo poder validarlas antes de implementar.

Por favor, cuando vayamos a implementar, no olvides estas buenas pr├ícticas:
"Selectores accesibles antes que CSS fr├ígiles: prioriza getByRole, getByLabel, getByTestId. Un cambio de clase no debe romper tus tests.

Automatizaci├│n en CI/CD: integra los tests en GitHub Actions con sharding (--shard 1/4 en Playwright) y cachea ~/.cache/ms-playwright.

Datos de prueba realistas: usa fixtures, factories (@faker-js/faker) y entornos seed cercanos a producci├│n.

Independencia entre tests: cada test debe poder ejecutarse aislado y en cualquier orden.

Trace y screenshots en fallos: activa trace: 'on-first-retry' en Playwright para depurar fallos de CI sin reproducir localmente.

Mantenimiento continuo: revisa y actualiza los tests cuando el sistema evoluciona; un test ignorado es deuda t├⌐cnica."

Y al momento de implementarlos (cuando yo te confirme el .md solicitado), necesito que ejecutes cada tests y verifques que pasa 3 veces seguidas, si no es as├¡, corr├¡gelo y c├│rrelo de nuevo hasta que pase 3 veces seguidas.

Me falt├│ otra buena pr├íctica "Pedir expl├¡citamente queries accesibles sobre selectores CSS fr├ígiles.

"Usa getByRole, getByLabel y getByTestId. No uses selectores de clase ni IDs auto-generados."

"

Cuando escribas el .MD por favor, ten mucho cuidado con estos anti-patrones "Anti-patrones de Gherkin generado por IA (lista cr├¡tica)
Los LLMs tienden a producir estos errores; el alumnado debe aprender a detectarlos y corregirlos:

Escenarios imperativos (paso a paso de UI):

Γ¥î When I click the submit button

Γ£à When the customer places the order

Demasiado t├⌐cnicos: referencias a IDs de DOM, JSON payloads o nombres de columnas de BD.

M├║ltiples When/Then por escenario: un escenario debe describir UN solo evento de negocio.

Falta de Examples o sobrespecificaci├│n de datos cuando deber├¡an usarse Scenario Outlines.

Lenguaje inconsistente: la misma acci├│n descrita de tres formas distintas en features distintas.

"Escenarios fantasma": el LLM inventa precondiciones no acordadas con negocio porque "rellenan bien".

P├⌐rdida del lenguaje ubicuo: el LLM sustituye t├⌐rminos del dominio por sin├│nimos gen├⌐ricos ("usuario" en vez de "candidato", "elemento" en vez de "vacante")."

---
### 2026-07-05 22:13:52

De acuerdo con todo. Movi Tests.md a la carpeta JALY-PruebsE2E. Ya puedes comenzar a implementar y ejecutar, toma en cuenta todas las buenas prácticas que te especifiqué.

---
### 2026-07-05 22:39:01

Deja activo ¿Ya validaste todo lo que te pedí? ¿Cada test corre bien 3 veces consecutivas y pasa sin problemas?

---
### 2026-07-06 06:06:20

Sí, lanza una corrida fresca para verla.
