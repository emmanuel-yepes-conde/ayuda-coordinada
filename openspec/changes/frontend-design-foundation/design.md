# Design: Frontend Design Foundation

## Current Status and Next Action

**Design readiness passed on 2026-08-15.** The maintainer explicitly approved (`aprobADO`) the complete canonical mobile and Desktop/Wide Stitch design set. Work Unit 1 implementation now exists and passed its focused build and responsive harness; 2 of 10 tasks are complete. Discovery, Detail, and final implementation acceptance remain pending. The overall change is not verified, accepted, releasable, or archived.

### Design Readiness

- [x] Canonical mobile and Desktop/Wide landing, Centers, and safe-detail evidence; Desktop/Wide Centers is `6806c9e118ea4da7bad0f905a7a1fdc7`.
- [x] Required mobile loading, empty, API-error, hidden-contact, and revealed-contact states.
- [x] Fixed Kanagawa Dragon dark direction with no light-mode alternative.
- [x] Current-API scope, privacy/trust constraints, and existing measured contrast evidence represented and recorded.
- [x] Final explicit human approval of the complete canonical design set recorded from the maintainer on 2026-08-15.

**Design-readiness result: PASSED.**

### Implementation Acceptance

- [ ] Contrast against actual semantic uses.
- [ ] Actual keyboard/focus, real `aria-live`, and focus management.
- [ ] Reduced-motion behavior.
- [ ] 320 px reflow and tablet transitions.
- [ ] Live API fidelity.
- [ ] Privacy enforcement for contact reveal.

These runtime checks remain mandatory before the implementation is verified or releasable and MUST NOT be waived or marked complete from design evidence.

## Technical Approach

Build a read-only donor slice on the existing Astro + React island boundary: `/` becomes landing/discovery; `/centros/detalle?id=…` becomes donor-safe detail. `lib/api.js` remains the transport boundary. The design-readiness evidence and final human approval defined in `design/frontend-design-foundation/design-evidence.md` are complete, so implementation may begin; runtime checks separately gate implementation acceptance and release.

## Architecture and Information Architecture

| Area | Decision and rationale |
|---|---|
| Shell | Keep `Base.astro`; add donor-oriented navigation, skip link, landmark structure, and shared status/focus primitives without introducing a router. |
| Landing/discovery | Keep `CentrosList.jsx` as the `/` island: thesis → geography controls → results, following existing requests and removing unsupported actions. |
| Detail | Keep query-string identity and `CentroDetalle.jsx`, but make it read-only. A return-to-discovery path handles missing, unknown, and failed IDs. |
| Visual signature | Use a “community noticeboard” rhythm: location labels form the spine; one warm rule connects filter, result, and detail. |
| Typography | Use system-available humanist sans for body/controls and a restrained, characterful display face only for the landing thesis; production font selection requires asset/licensing confirmation. |

## Data and API Boundary

```text
Base.astro → CentrosList → getDepartamentos/getMunicipios/getCentros
                                 └→ /api/departamentos, /api/municipios,
                                     /api/centros?departamento&municipio
result link → CentroDetalle → getCentro(id) → /api/centros/:id
```

Only current fields may render: `id`, `nombre`, `departamento`, `municipio`, optional `dias_envio`, `destino`, `imagen_url`, and—after reveal—`contacto`, `telefono`. Coordinates remain unused. No needs, supplies, mutation, verification, auth, moderation, search, distance, or inventory contract is introduced.

## Interaction and State Model

- Department selection resets municipality, then loads valid municipalities; either geography value may filter centers.
- Results are mutually exclusive: loading (`role=status`), success, actionable empty, or error (`role=alert` with retry). Failure obscures prior results.
- Every card and detail says “Centro no verificado” in text plus icon. Initial location is municipality + department only.
- “Mostrar contacto” reveals contact name and phone together in-page and changes to “Ocultar contacto.” Copy states this is a presentation choice, not protected access.
- Detail has loading, unavailable/error, unrevealed, and revealed states. Image failure becomes a neutral text fallback.

## Responsive and Accessibility Strategy

Start at 320–430 px: single column, 16 px gutters, 44 px targets, stacked filters, no horizontal page scroll. At ≥768 px, filters share a row and results use two columns; at ≥1100 px, bounded asymmetric columns enhance the same DOM order. Use native semantics, `aria-live`, logical focus, a 2 px offset focus ring, text/icon cues, and `prefers-reduced-motion`. Target WCAG 2.2 AA; keyboard, reflow, contrast, and announcements require implementation verification.

## Kanagawa Dragon Semantic Tokens

Measured with WCAG relative luminance; values are design targets, not an upstream-theme accessibility claim.

| Role | Pairing | Contrast |
|---|---|---:|
| Canvas/body | `#0d0c0c` / `#c5c9c5` | 11.66:1 |
| Surface/body | `#1D1C19` / `#c5c9c5` | 10.17:1 |
| Surface/muted | `#1D1C19` / `#a6a69c` | 6.94:1 |
| Primary/label | `#87a987` / `#0d0c0c` | 7.49:1 |
| Focus/adjacent surface | `#c4b28a` / `#1D1C19` | 8.18:1 |
| Error/surface | `#c4746e` / `#1D1C19` | 4.93:1 |
| Success/surface | `#87a987` / `#1D1C19` | 6.54:1 |
| Warning/unverified | `#c4b28a` / `#1D1C19` | 8.18:1 |
| Info/surface | `#8ba4b0` / `#1D1C19` | 6.52:1 |
| Disabled text/background | `#a6a69c` / `#282727` | 6.07:1 |

Control borders use `#7a8382` on `#1D1C19` (4.38:1). Disabled state also uses shape and `disabled`, never opacity/color alone.

## Delivery, Rollback, and Decision Records

| Decision | Rejected alternative | Rationale |
|---|---|---|
| Foundation → discovery → detail auto-chain | One oversized PR | Keeps each unit below the configured 800-line review budget and independently revertible. |
| Stitch evidence before source | Code-first polish | Required evidence gate; prevents polishing unsupported IA. |
| Impeccable after approval, project-scoped and pinned | Install now/runtime dependency | It is later shared guidance, not application runtime; no install/init occurs in this phase. |
| Frontend-only contact concealment | Claim privacy/access control | The API already returns contact and coordinates; only presentation changes. |

No migration or backend rollback is required. Each later UI unit must preserve current API calls and can be reverted independently.

## File Changes and Verification

| Path | Action |
|---|---|
| `design/frontend-design-foundation/stitch-evidence-manifest.md` | Maintain stable project, design-system asset, canonical/rejected screen IDs, visual review scope, and pending gate evidence. |
| `Base.astro`, `index.astro`, `CentrosList.jsx`, `CentroDetalle.jsx`, `global.css` | Modify in later apply units only. |

Design-readiness verification includes the existing measured contrast evidence plus review that canonical candidates represent current-API fields/scope and unverified, approximate-location, and explicit contact-reveal constraints. Post-implementation acceptance verifies keyboard reachability, focus order, visible focus, names, activation, real announcements and focus management, 320 px reflow and tablet transitions, reduced motion, live current-API fidelity, and privacy enforcement. Component/E2E accessibility checks may be used when a runner is approved alongside the existing `pnpm build`. Stitch screenshots remain structural/visual evidence only and do not prove runtime accessibility or behavior. Production threat-matrix rows for documentation paths, Git selection/state, push, and PR commands are N/A: this change adds no executable classification, VCS automation, or process wrapper.

## Evidence Model and Limitations

- `design/frontend-design-foundation/stitch-evidence-manifest.md` links stable remote Stitch resources and captures review lineage; it is not repository-native editable source.
- Generated screens prove explicit consumption of the Kanagawa Dragon asset, but project-level `designTheme` binding remains unproven and empty after failed update attempts.
- Kanagawa Dragon dark mode is the fixed visual direction; no light-mode alternative is in scope. The earlier direction confirmation was distinct from the final approval of the complete canonical screen set recorded on 2026-08-15.
- Do not claim offline reproducibility, deterministic local exports, CLI lint/analyze parity, or accessibility proof from Stitch.
- Design readiness and final explicit human approval are complete, so implementation may begin under the approved contract. Runtime checks remain mandatory before implementation acceptance or release.
