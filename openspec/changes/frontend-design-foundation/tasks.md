# Tasks: Frontend Design Foundation

## Review Workload Forecast

| Field | Value |
|---|---|
| Estimated changed lines | 1,100–1,600 authored lines |
| Review budget / default guard | 8,000 / 400 changed lines |
| Chained PRs recommended | No |
| Work-unit organization | Tooling → shell/tokens → discovery → safe detail/acceptance within one PR |
| Delivery strategy | `exception-ok` / one PR with maintainer-approved `size:exception` |
| Chain strategy | None; no chained PR strategy applies |
| Decision needed before apply | No |

Decision needed before apply: No
Chained PRs recommended: No
Chain strategy: none; one PR with maintainer-approved size:exception
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Delivery boundary | Focused test command | Runtime harness | Rollback boundary |
|---|---|---|---|---|---|
| 1 | Pin project-scoped Impeccable guidance; establish shell/tokens | Work Unit 1 in the single feature PR | `pnpm build` | `pnpm dev:web`; inspect `/` at 320/768/1100 px | Impeccable-generated project files, `PRODUCT.md`, `DESIGN.md`, `Base.astro`, `global.css` |
| 2 | Deliver current-API discovery and request states | Work Unit 2 in the single feature PR | `pnpm build` | `pnpm dev`; exercise geography and API failure/retry | `index.astro`, `CentrosList.jsx`, discovery CSS |
| 3 | Deliver donor-safe read-only detail | Work Unit 3 in the single feature PR | `pnpm build` | `pnpm dev`; open missing/unknown/valid IDs and reveal contact | `detalle.astro`, `CentroDetalle.jsx`, detail CSS |
| 4 | Record mandatory runtime acceptance | Work Unit 4 in the single feature PR | `pnpm build` | `pnpm dev`; keyboard, screen-reader, reduced-motion, responsive, live-API checks | Acceptance evidence only; no production rollback |

## Phase 1: Governed Foundation

- [x] 1.1 Add pinned Impeccable v4.1.1 as repository-scoped guidance; generate/review `PRODUCT.md` and `DESIGN.md`, keeping `package.json` and `apps/web/package.json` runtime dependencies unchanged.
- [x] 1.2 GREEN—update `apps/web/src/layouts/Base.astro`, `apps/web/src/pages/index.astro`, and `apps/web/src/styles/global.css` with Spanish donor IA, skip link/landmarks, fixed Kanagawa Dragon dark tokens, visible focus, 44 px targets, reduced motion, and 320/768/1100 px layouts; run `pnpm build`.

## Phase 2: Discovery

- [x] 2.1 RED—using `pnpm dev`, record current failures in `CentrosList.jsx`: exposed contact/coordinates, unsupported actions, stale error results, missing status semantics, and municipality reset behavior.
- [x] 2.2 GREEN—refactor `apps/web/src/components/CentrosList.jsx` to current `getDepartamentos/getMunicipios/getCentros` reads only; reset municipality, render mutually exclusive loading/empty/error/retry/results with `role="status"`/`role="alert"`, and show approximate location plus “Centro no verificado.”
- [x] 2.3 Verify keyboard order, announcements, image fallback, absent optional fields, API failure/retry, and no search/distance/verification/inventory/mutation controls; run `pnpm build`.

## Phase 3: Donor-Safe Detail

- [x] 3.1 RED—using `pnpm dev`, prove `CentroDetalle.jsx` currently exposes contact/coordinates and mutation/needs paths before explicit reveal.
- [x] 3.2 GREEN—make `apps/web/src/pages/centros/detalle.astro` and `apps/web/src/components/CentroDetalle.jsx` read-only via `getCentro(id)`; handle missing/unknown/failed IDs, hide contact and coordinates initially, label unverified status, and add explicit show/hide contact with focus management and explanatory copy.
- [x] 3.3 Verify revealed contact is name/phone only, failed images use text fallback, and discovery return remains available; run `pnpm build`.

## Phase 4: Implementation Acceptance

- [x] 4.1 Run `pnpm dev` against the live API and record actual semantic contrast, keyboard/focus, `aria-live`/focus management, reduced motion, 320 px/tablet reflow, API-field fidelity, and contact-reveal privacy results; keep acceptance blocked on any failure.
- [x] 4.2 Run final `pnpm build`; confirm no backend, account, verification, moderation, needs, inventory, registration, authentication, or light-mode capability changed.
