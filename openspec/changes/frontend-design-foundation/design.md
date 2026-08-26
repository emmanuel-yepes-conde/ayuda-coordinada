# Design: Frontend Design Foundation

## Current Status and Next Action

**Design readiness passed on 2026-08-15.** The maintainer explicitly approved (`aprobADO`) the complete canonical mobile and Desktop/Wide Stitch design set. Phase 4 implementation acceptance passed the Discovery 17-check guard, Detail 18-assertion guard, and final 36-assertion acceptance harness; all 10 tasks are complete. The change is ready for independent `sdd-verify` and is not yet SDD-verified, releasable, or archived.

### Design Readiness

- [x] Canonical mobile and Desktop/Wide landing, Centers, and safe-detail evidence; Desktop/Wide Centers is `6806c9e118ea4da7bad0f905a7a1fdc7`.
- [x] Required mobile loading, empty, API-error, hidden-contact, and revealed-contact states.
- [x] Fixed Kanagawa Dragon dark direction with no light-mode alternative.
- [x] Current-API scope, privacy/trust constraints, and existing measured contrast evidence represented and recorded.
- [x] Final explicit human approval of the complete canonical design set recorded from the maintainer on 2026-08-15.

**Design-readiness result: PASSED.**

### Implementation Acceptance

- [x] Contrast against actual semantic uses.
- [x] Actual keyboard/focus, real `aria-live`, and focus management.
- [x] Reduced-motion behavior.
- [x] 320 px reflow and tablet transitions.
- [x] Live API fidelity.
- [x] Privacy enforcement for contact reveal.

These runtime checks were mandatory, were not waived from design evidence, and passed against the running implementation. Independent `sdd-verify` still gates verification and release.

## Technical Approach

The completed read-only donor slice uses the existing Astro + React island boundary: `/` provides landing/discovery; `/centros/detalle?id=…` provides donor-safe detail. `lib/api.js` remains the transport boundary. Design-readiness evidence and final human approval permitted implementation, and Phase 4 runtime checks now prove implementation acceptance; independent `sdd-verify` separately gates release.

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
| One PR with maintainer-approved `size:exception` | Chained PR delivery | Applies the authoritative `exception-ok` decision and 8,000-line review budget while retaining independently revertible work-unit boundaries. |
| Stitch evidence before source | Code-first polish | Required evidence gate; prevents polishing unsupported IA. |
| Impeccable after approval, project-scoped and pinned | Install now/runtime dependency | It is later shared guidance, not application runtime; no install/init occurs in this phase. |
| Frontend-only contact concealment | Claim privacy/access control | The API already returns contact and coordinates; only presentation changes. |

No migration or backend rollback is required. Each UI work unit preserves current API calls and can be reverted independently within the single PR.

## File Changes and Verification

| Path | Action |
|---|---|
| `design/frontend-design-foundation/stitch-evidence-manifest.md` | Maintain stable project, design-system asset, canonical/rejected screen IDs, visual review scope, and pending gate evidence. |
| `Base.astro`, `index.astro`, `CentrosList.jsx`, `CentroDetalle.jsx`, `global.css` | Implemented and accepted across Work Units 1–4. |
| `openspec/changes/frontend-design-foundation/acceptance-runtime-harness.mjs` | Exercise final semantic contrast, keyboard/focus, announcements, reduced motion, responsive, API, and privacy acceptance against the running implementation. |

Design-readiness verification includes the existing measured contrast evidence plus review that canonical candidates represent current-API fields/scope and unverified, approximate-location, and explicit contact-reveal constraints. Phase 4 implementation acceptance verified keyboard reachability, focus order, visible focus, names, activation, real announcements and focus management, 320 px reflow and tablet transitions, reduced motion, live current-API fidelity, and privacy enforcement through the controlled runtime harnesses, then passed the focused web build and prohibited-capability guards. Stitch screenshots remain structural/visual evidence only and do not prove runtime accessibility or behavior. Production threat-matrix rows for documentation paths, Git selection/state, push, and PR commands are N/A: this change adds no executable classification, VCS automation, or process wrapper.

## Evidence Model and Limitations

- `design/frontend-design-foundation/stitch-evidence-manifest.md` links stable remote Stitch resources and captures review lineage; it is not repository-native editable source.
- Generated screens prove explicit consumption of the Kanagawa Dragon asset, but project-level `designTheme` binding remains unproven and empty after failed update attempts.
- Kanagawa Dragon dark mode is the fixed visual direction; no light-mode alternative is in scope. The earlier direction confirmation was distinct from the final approval of the complete canonical screen set recorded on 2026-08-15.
- Do not claim offline reproducibility, deterministic local exports, CLI lint/analyze parity, or accessibility proof from Stitch.
- Design readiness, implementation, and Phase 4 runtime acceptance are complete. Independent `sdd-verify` remains mandatory before release or archive.
