# Proposal: Frontend Design Foundation

## Current Status and Next Action

**Design readiness passed on 2026-08-15.** The maintainer explicitly approved (`aprobADO`) the complete canonical mobile and Desktop/Wide Stitch design set. All four work units now pass their focused builds and runtime harnesses; all 10 implementation tasks are complete. The change is ready for independent `sdd-verify` and is not yet SDD-verified, releasable, or archived.

### Design Readiness

- [x] Canonical mobile and Desktop/Wide landing, Centers, and safe-detail evidence; Desktop/Wide Centers is `6806c9e118ea4da7bad0f905a7a1fdc7`.
- [x] Required mobile loading, empty, API-error, hidden-contact, and revealed-contact states.
- [x] Fixed Kanagawa Dragon dark direction with no light-mode alternative.
- [x] Current-API scope, privacy/trust constraints, and measured token contrast evidence represented and recorded.
- [x] Final explicit human approval of the complete canonical design set recorded from the maintainer on 2026-08-15.

**Design-readiness result: PASSED.**

### Implementation Acceptance

- [x] Contrast against actual semantic uses.
- [x] Actual keyboard/focus, real `aria-live`, and focus management.
- [x] Reduced-motion behavior.
- [x] 320 px reflow and tablet transitions.
- [x] Live API fidelity.
- [x] Privacy enforcement for contact reveal.

Implementation acceptance was not waived or inferred from Stitch evidence; it passed against the running implementation. Independent `sdd-verify` remains mandatory before release.

## Intent

Establish a design-approved, mobile-first journey for finding where to donate. Today it lacks coherent donor structure and trust/privacy foundations.

## Goals and Non-Goals

### Goals
- Make landing, discovery, and detail trustworthy and community-oriented without dramatizing affected communities.
- Label every center **unverified**, show approximate location first, and require explicit contact reveal.
- Produce design evidence before implementation.

### Non-Goals
- Registration, needs, inventory mutation, coordination, moderation, verification, authentication, other roles, or API changes.
- Unsupported search, distance, verification, and inventory filters.

## Scope

### In Scope
- Donor home/landing, department/municipality discovery, and donor-safe center detail.
- Current API capabilities only, including contract-compatible design records.
- Responsive states, accessibility evidence, and reusable visual foundations.

### Out of Scope
- All other audiences and workflows; they remain explicit later phases.

## Capabilities

### New Capabilities
- `donor-center-journey`: Filter and inspect unverified centers with explicit contact reveal.

### Modified Capabilities
None; no existing main specifications are present.

## Proposed Approach

1. Maintain this documentation contract as the design evidence gate.
2. Maintain the governed Google Stitch project and explicit Kanagawa Dragon asset consumption while keeping the unproven project-level theme binding visible.
3. Maintain Spanish-copy mobile-first and wider landing, discovery, and detail coverage using current API capabilities only and the fixed Kanagawa Dragon dark direction; no light-mode alternative is in scope.
4. Maintain stable project, design-system asset, and canonical/rejected screen IDs plus review decisions in the repository-versioned Stitch evidence manifest.
5. Preserve the final explicit human approval recorded on 2026-08-15 after confirmation of the design-readiness evidence, including measured contrast and visual representation of current-API and privacy/trust constraints.
6. With design readiness passed, add pinned Impeccable as project-scoped, versioned guidance/tooling—never a runtime dependency—then plan implementation.
7. Verify actual semantic contrast, keyboard/focus, real `aria-live` and focus management, reduced motion, responsive runtime behavior, live API fidelity, and privacy enforcement against the implementation before acceptance or release; Stitch screens alone are not proof.

## Affected Surfaces

| Surface | Impact |
|---|---|
| `design/` | Current Stitch evidence manifest and review records; no claim of editable Stitch source or runtime proof |
| `apps/web/src/pages/`, `layouts/Base.astro` | Later donor IA/shell changes |
| `components/CentrosList.jsx`, `CentroDetalle.jsx` | Later discovery/detail changes |
| `styles/global.css` | Later tokens, responsive/accessibility states |
| `lib/api.js`, API | Unchanged capability boundary |

## Design Readiness Success Criteria

- [x] Stitch project, design-system, and canonical screen evidence covers all three responsive surfaces.
- [x] Evidence records measured Kanagawa Dragon contrast and visually represents trust/privacy rules.
- [x] Designs stay within current API fields, filters, and states.
- [x] Other roles and mutations remain absent.
- [x] Final explicit human approval of the complete canonical design set recorded from the maintainer on 2026-08-15.

## Implementation Acceptance Success Criteria

- [x] Runtime checks prove actual semantic contrast, keyboard/focus, real `aria-live` and focus management, reduced motion, 320 px reflow and tablet transitions, live API fidelity, and privacy enforcement.
- [x] Every implementation-acceptance runtime check passes; independent `sdd-verify` remains required before release.

## Risks and Mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Implied verification/backend privacy | High | Explicit copy and frontend-only boundary |
| Project-level Stitch design-theme binding is unproven | Medium | Record explicit asset consumption by screens and keep the empty/failed project binding limitation visible |
| Stitch screens are mistaken for runtime proof | High | Keep runtime acceptance mandatory after implementation and prohibit completing it from screenshots |
| Palette pairings fail accessibility | Medium | Measure semantic states before approval |
| One-PR implementation creates a large review surface | Accepted | Use the maintainer-approved `size:exception`, an 8,000-line review budget, and independently revertible work-unit boundaries |

## Rollback Boundaries

Stitch evidence records, Impeccable tooling, and later implementation revert independently. Future units avoid API/data migrations and preserve per-unit rollback.

## Delivery Implications

Use `exception-ok`: one PR with the maintainer-approved `size:exception` and an 8,000-line review budget. No chained PR strategy applies; the four work units remain review and rollback boundaries within the single PR. Approved Stitch resource lineage, design constraints, measured contrast evidence, and recorded final human approval permitted implementation to begin. Runtime checks separately gate implementation acceptance and release. Stitch does not provide repository-native editable source, offline reproducibility, deterministic local exports, CLI lint/analyze parity, or accessibility proof.
