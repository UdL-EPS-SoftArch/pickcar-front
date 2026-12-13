---
description: Implementa una o varias issues de GitHub de pickcar-front siguiendo el flujo SDD del proyecto
argument-hint: <número(s) de issue> [notas extra]
---

# Tarea: implementar issue(s) de PickCar Front

**Issues:** $ARGUMENTS

## 1. Contexto del proyecto

- Repositorio: `UdL-EPS-SoftArch/pickcar-front` (frontend de PickCar, "Pick it, Drive it.").
- Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, shadcn/ui, `react-hook-form`, `halfred` (HAL+JSON).
- Backend: API Spring Data REST (HAL) en `http://localhost:8080`; frontend en `http://localhost:3000`.
- Tests: Cucumber + Playwright (`tests/e2e/*.feature`, `tests/e2e/steps/*.steps.ts`).
- Antes de escribir código lee **`AGENTS.md`** y **`CONVENTIONS.md`**, y los playbooks de `skills/` que apliquen.
- Esta versión de Next.js tiene cambios incompatibles: consulta `node_modules/next/dist/docs/` antes de usar una API de la que no estés seguro.

## 2. Leer las issues

1. Para cada número de issue indicado arriba, obtén de GitHub (con el MCP de GitHub o, si no está disponible, `gh issue view <n> --repo UdL-EPS-SoftArch/pickcar-front --comments`):
   título, descripción, criterios de aceptación, labels, comentarios e issues/PRs enlazados.
2. Si la issue depende de entidades o endpoints del backend, comprueba cómo los expone la API (nombres de recursos, relaciones, roles) antes de definir tipos.
3. Si algo es ambiguo o contradice el código actual, pregúntame antes de implementar. No inventes requisitos.

## 3. Rama

- Parte de `develop` actualizado (`git fetch && git checkout develop && git pull`).
- Crea la rama `feature/<n>-<descripcion-corta-en-kebab-case>` (una rama por issue salvo que te diga lo contrario).

## 4. Flujo SDD (en este orden)

1. **Spec** — `skills/sdd-feature-designer/SKILL.md`: escenarios Gherkin concisos en `tests/e2e/<feature>.feature` que cubran los criterios de aceptación.
2. **Red** — `skills/sdd-cucumber-steps/SKILL.md`: step definitions en `tests/e2e/steps/<feature>.steps.ts`, reutilizando `this.page` del World y los steps existentes (p. ej. `login.steps.ts`). No redeclares hooks `Before`/`After`.
3. **Green / API** — `skills/nextjs-hal-api/SKILL.md`: tipos `src/types/<entity>.ts` (`<Entity> = <Entity>Entity & Resource`) y servicio `src/api/<entity>Api.ts` (`<Entity>Service(authProvider)`), usando solo `getHal`/`postHal`/`mergeHal`/… de `src/api/halClient.ts` (nunca `fetch` directo).
4. **Green / UI** — `skills/nextjs-ui-pages/SKILL.md`: páginas en `src/app/`. Server Components para lectura (`await props.params`), Client Components con `react-hook-form` + `@/components/ui/*` para formularios. `serverAuthProvider` en servidor, `clientAuthProvider()` y `useAuth()` en cliente. Cada `<Input id>` con su `<Label htmlFor>`.
5. **Verify** — `skills/sdd-bdd-verifier/SKILL.md`: ejecuta `npm run lint`, `npm run build` y `npm run test:e2e:ci` (requiere backend en :8080 y Next en :3000). Si el backend no está levantado, dímelo en vez de dar los tests por buenos.

## 5. Reglas

- Cambios mínimos y centrados en la issue; no refactorices código no relacionado.
- Sigue el estilo y patrones de los ficheros existentes (`record`, `user`) como referencia.
- **No hagas commits, push ni abras la PR** hasta que yo te lo ordene explícitamente. Deja los cambios sin commitear en la rama.
- Cuando te pida hacer commit, usa Conventional Commits (`feat:`, `fix:`, `test:`, `chore:`…) con referencia a la issue (`#<n>`).

## 6. Al terminar

Dame un resumen con:
- Qué criterios de aceptación cubre cada escenario.
- Ficheros creados/modificados.
- Resultado real de lint, build y tests (con la salida si algo falla).
- Puntos pendientes o dudas.
- Propuesta de mensaje(s) de commit y de título y descripción de la PR hacia `develop` (incluyendo `Closes #<n>`).
