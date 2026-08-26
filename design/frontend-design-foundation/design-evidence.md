# Google Stitch Design Evidence Contract: Frontend Design Foundation

## Current Status

**Design readiness passed on 2026-08-15.** The maintainer explicitly approved the complete canonical mobile and Desktop/Wide Stitch design set by responding `aprobADO`. Work Unit 1 implementation now exists and passed its focused build and responsive harness; 2 of 10 tasks are complete. Discovery, Detail, and final implementation acceptance remain pending. The overall change is not verified, accepted, releasable, or archived.

The active order is:

1. Keep stable Stitch resource IDs, canonical selections, rejection decisions, and the dated final approval record in `stitch-evidence-manifest.md`.
2. Continue with Work Unit 2 under the approved design contract.
3. Complete mandatory runtime acceptance checks against the implementation before it is considered verified or releasable.

The private Stitch project, Kanagawa Dragon design-system asset, canonical screen IDs, and rejected Desktop Centers attempts are recorded in `stitch-evidence-manifest.md`. Explicit asset consumption by generated screens is proven; project-level `designTheme` binding remains unproven and empty after failed update attempts.

## Design Readiness

The approved evidence MUST establish all of the following before implementation:

| Evidence | Required record |
|---|---|
| Stitch project | Stable project ID and reviewable project reference |
| Design system | Stable asset ID, Kanagawa Dragon source colors, measured semantic roles, typography, shape, and spacing decisions |
| Screens | Stable screen IDs for donor landing/discovery/detail in mobile-first and wider compositions |
| Generation lineage | Prompts, selected variants, rejected alternatives, and human review decisions |
| Review material | Dated captures or exports where Stitch makes them available; missing export capability must be stated rather than simulated |
| Design review | Canonical candidates represent current-API fields/scope and privacy/trust constraints; existing measured token contrast evidence is recorded |
| Approval | Reviewer, date, scope, unresolved limitations, and implementation-ready decision |

The repository-versioned `stitch-evidence-manifest.md` links these records without claiming that the repository contains Stitch's editable source. Stitch evidence is remote-resource lineage plus review records, not proof of offline reproducibility, deterministic local export, CLI lint/analyze parity, runtime behavior, privacy enforcement, or accessibility conformance.

Current canonical evidence includes mobile and Desktop/Wide landing, Centers, and safe detail; Desktop/Wide Centers is `6806c9e118ea4da7bad0f905a7a1fdc7`. Required mobile loading, empty, API-error, hidden-contact, and revealed-contact states are recorded. Kanagawa Dragon dark mode is fixed with no light-mode alternative. The maintainer's final explicit approval covers the complete canonical set and is dated 2026-08-15 in `stitch-evidence-manifest.md`.

### Design-Readiness Checklist

- [x] Complete canonical mobile and Desktop/Wide surface coverage.
- [x] Required mobile request and contact states.
- [x] Fixed Kanagawa Dragon dark direction with no light-mode alternative.
- [x] Current-API scope and privacy/trust constraints represented in canonical candidates.
- [x] Existing measured token contrast evidence recorded.
- [x] Final explicit human approval of the complete canonical design set recorded from the maintainer on 2026-08-15.

**Design-readiness result: PASSED.** Work Unit 1 implementation exists, but this design-readiness result remains design evidence and does not establish final implementation acceptance.

## Implementation Acceptance

These checks require running implementation and are not prerequisites to begin implementation after design readiness passes. They remain mandatory and MUST NOT be waived or marked complete before the implementation is considered verified or releasable.

### Runtime Acceptance Matrix

| Check | Minimum proof |
|---|---|
| Contrast | Measured ratios for actual semantic text, surface, action, focus, error, disabled, and status pairings |
| Keyboard and focus | Actual reachability, order, names, activation, visible focus, real `aria-live`, and focus management |
| Reduced motion | Actual `prefers-reduced-motion` behavior suppresses non-essential motion |
| Responsive behavior | Actual 320 px reflow and tablet transitions, readable actions, and no horizontal page scrolling |
| API fidelity | Running journey uses current department, municipality, center-list, and center-detail reads without invented capability |
| Privacy and trust | Running journey enforces unverified labels, approximate location first, and explicit contact reveal without claiming access control |

Stitch screenshots remain structural/visual evidence only. They cannot prove runtime semantics, keyboard operation, motion preferences, responsive transitions, live API behavior, or privacy enforcement.

## Approved Product Constraints

- The bounded donor journey is landing, current-API discovery, and donor-safe detail.
- Compositions are mobile-first with wider enhancements of the same journey.
- Kanagawa Dragon dark mode is the fixed visual direction; no light-mode alternative is in scope, and source colors require measured semantic web roles.
- Product copy is Spanish even though technical documentation remains English.
- Every center is explicitly unverified.
- Location is approximate initially; precise coordinates are not shown.
- Contact name and phone remain hidden until explicit reveal.
- Impeccable may be added only after design approval as pinned, project-scoped guidance, never as a runtime dependency.

## Prepared Kanagawa Dragon Measurements

WCAG 2.x relative-luminance calculations were run directly against canonical source colors. These pairings are candidates for the Stitch design system and MUST be rechecked against every actual semantic use during implementation acceptance.

| Evidence target | Foreground / background | Ratio | Result |
|---|---|---:|---|
| Body on canvas | `#c5c9c5` / `#0d0c0c` | 11.66:1 | AAA normal text |
| Body on surface | `#c5c9c5` / `#1D1C19` | 10.17:1 | AAA normal text |
| Muted on surface | `#a6a69c` / `#1D1C19` | 6.94:1 | AA normal text |
| Primary label | `#0d0c0c` / `#87a987` | 7.49:1 | AAA normal text |
| Primary hover label | `#0d0c0c` / `#8a9a7b` | 6.50:1 | AA normal text |
| Focus vs surface | `#c4b28a` / `#1D1C19` | 8.18:1 | Exceeds 3:1 UI contrast |
| Error on surface | `#c4746e` / `#1D1C19` | 4.93:1 | AA normal text |
| Success on surface | `#87a987` / `#1D1C19` | 6.54:1 | AA normal text |
| Warning/unverified | `#c4b28a` / `#1D1C19` | 8.18:1 | AAA normal text |
| Info on surface | `#8ba4b0` / `#1D1C19` | 6.52:1 | AA normal text |
| Disabled label/state | `#a6a69c` / `#282727` | 6.07:1 | AA text; still paired with `disabled` and shape |
| Control border vs surface | `#7a8382` / `#1D1C19` | 4.38:1 | Exceeds 3:1 UI contrast |

The earlier candidate `#625e5a` border on `#1D1C19` measured 2.65:1 and was rejected for meaningful control boundaries. White text on `#658594` measured 2.35:1 and was rejected for primary actions.

## Superseded History: OpenPencil Investigation

> **Superseded on 2026-08-15.** This section preserves the exact OpenPencil investigation and results for audit history. It is not the active authoring workflow, evidence gate, or next action, and none of these commands or results came from Google Stitch.

### Historical Outcome

**Blocked before native composition authoring.** Installed OpenPencil CLI v0.13.2 could read, mutate, lint, analyze, and export an existing `.fig`, but it could not create the first document offline. No source file existed in the repository or installed CLI package, and no fake `.fig`/`.pen`, MCP substitution, installation, upgrade, or application-source change was made.

### Historical Tool and Exact Commands

Run from `D:\cursos\ayuda-coordinada` on 2026-08-15.

```powershell
Get-Command openpencil
openpencil --version
openpencil --help
openpencil eval --help
openpencil export --help
openpencil lint --help
openpencil analyze --help
openpencil formats
openpencil convert --help
openpencil info --help
openpencil tree --help
openpencil variables --help
```

Resolved executable: `C:\Users\Juan\scoop\apps\nodejs-lts\current\bin\openpencil.ps1`. Reported version: `0.13.2`.

`openpencil formats` reported:

- `.fig`: readable, writable, native document.
- `.pen`: readable interchange document, not writable.
- PNG/JPG/WEBP/SVG/PDF: derived exports.
- JSX: node/selection export only.

The documented offline authoring candidate was tested without an input document:

```powershell
openpencil eval `
  --output "C:\Users\Juan\AppData\Local\Temp\opencode\openpencil-offline-proof.fig" `
  --code "const page = figma.createPage(); page.name = 'Offline Proof'; return {page: page.name};" `
  --json
```

Exact failure:

```text
ERROR Could not connect to OpenPencil app on localhost:7600.
Is the app running? Start it with: bun run tauri dev
```

No output file was created. Installed v0.13.2 implementation evidence (`dist/index.mjs`, lines 625–648) confirmed the behavior: omitted `FILE` entered app RPC mode; file mode first called `loadDocument(file)` and only then could `--write`/`--output` serialize the graph as `.fig`. Therefore CLI-only offline bootstrap required an existing valid source.

Repository and installed-package searches found no `.fig` or `.pen` seed. Creating a hand-written interchange file would have substituted an unverified format author for the required CLI route, so it was intentionally rejected.

### Historical Artifact Inventory at Supersession

| Artifact | Historical state |
|---|---|
| Native OpenPencil `.fig` source | Blocked; no safe offline bootstrap |
| System/token board | Blocked; required exact native source |
| Mobile landing, discovery/filtering, detail | Blocked |
| Wider desktop enhancements | Blocked |
| Loading, empty, error, unverified, approximate-location, contact-reveal states | Blocked |
| CLI lint: recommended/strict/accessibility | Not runnable without source |
| CLI analyses: colors/typography/spacing/clusters | Not runnable without source |
| PNG/PDF/SVG review exports | Not runnable without source |
| Technical `design.md` | Created |
| Historical reproducibility record | Created |

The former next decision was to authorize a trusted desktop bootstrap for a native `.fig`. That decision is superseded. Desktop/Wide Centros evidence and the later final explicit human approval of the complete canonical design set are now recorded.
