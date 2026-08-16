# Exploration: Frontend design foundation

Suggested change name: `frontend-design-foundation`.

> **Current status:** Design readiness passed on 2026-08-15 after the maintainer explicitly approved (`aprobADO`) the complete canonical mobile and Desktop/Wide Stitch design set. Work Unit 1 implementation now exists and passed its focused build and responsive harness; 2 of 10 tasks are complete. Discovery, Detail, and final implementation acceptance remain pending. The overall change is not verified, accepted, releasable, or archived. The OpenPencil material below is retained only in the explicitly marked superseded-history section.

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

These runtime checks require implementation and remain mandatory before it is verified or releasable. Stitch screenshots remain structural/visual evidence only.

### Current State

#### Product and information architecture

The current frontend is a small Spanish-language Astro 5 site with React 18 islands. `Base.astro` supplies one shared header, a brand link to `/`, and a single navigation action for registering a center. Four routes exist:

| Route | Current purpose | Primary coupling |
|---|---|---|
| `/` | Filter and browse collection centers | Departments, municipalities, centers API |
| `/centros/detalle?id=…` | View one center, inspect supplies, add supply records | Center and supplies APIs; query-string identity |
| `/centros/nuevo` | Register a center and select its map location | Center API, browser geolocation, Leaflet, OSM tiles, Nominatim |
| `/necesidades/nueva?centro_id=…` | Publish a need for a center | Centers and needs APIs; query-string preselection |

The strongest current journey is **find a center → inspect it → report a need or register supplies**. A second journey is **register a center → locate it on a map**. The backend also supports listing needs and marking them open/resolved, and the frontend API client exposes those calls, but no route or component presents that workflow. Navigation therefore does not communicate the system's full coordination model.

The UI is tightly coupled to the REST response fields and URL query parameters. `apps/web/src/lib/api.js` directly calls a configurable `PUBLIC_API_URL` with a localhost fallback. There is no frontend data/domain layer, authentication, authorization, moderation, or role distinction. Center creation requires contact details and exact coordinates; need creation trusts a selected center; supply creation aggregates records client-side. These are product and trust boundaries, not merely visual concerns.

#### Confirmed product and delivery decisions

The product continues to serve donors, collection centers, coordinators/volunteers, and affected communities, but the **first bounded slice is donor-only**. Its priority journey is **find where to donate**, comprising:

1. A home/landing entry point oriented to donors.
2. Center discovery using filters supported by the current API.
3. Center detail sufficient to decide where and how to donate.

Center registration, need publishing, inventory mutation, coordination, and other audience-specific workflows are explicit later phases and non-goals for this change. The slice is mobile-first; desktop layouts enhance the same journey rather than defining it. The visual character must be community-oriented and trustworthy without dramatizing need, crisis, or affected communities. Kanagawa Dragon remains the mandatory palette.

Every center must be explicitly labeled **unverified**, and interface language or presentation must not imply endorsement. Discovery initially shows approximate location rather than precise coordinates. Contact information is hidden by default and revealed only through an explicit user action. The prototype and first implementation slice may use only capabilities and fields supported by the current API; static design records are allowed only when they conform to that contract.

Google Stitch project, design-system, and screen lineage govern visual evidence. `design/frontend-design-foundation/stitch-evidence-manifest.md` records stable IDs, canonical and rejected candidates, visual review scope, design readiness, and later implementation acceptance. Generated screens prove explicit design-system asset consumption, but project-level `designTheme` binding remains unproven and empty after failed update attempts. The manifest does not claim repository-native editable source, offline reproducibility, deterministic local exports, CLI lint/analyze parity, runtime behavior, privacy enforcement, or accessibility proof. Impeccable will be added only after design approval as project-scoped, versioned team development tooling—not as a runtime dependency.

#### Components and styling

The frontend uses one global stylesheet and seven main UI units: `Base`, `CentrosList`, `CentroDetalle`, `NuevoCentroForm`, `NuevaNecesidadForm`, `Autocomplete`, and `MapaUbicacion`. Styling is a lightweight token layer (`--bg`, `--surface`, semantic colors, one radius, one shadow) plus global classes and many inline styles. The visual language is a generic blue/gray system stack with cards, pill navigation, emoji icons, and uniform primary buttons. It is coherent enough to be evidence, but not yet a distinctive or documented identity.

Responsive behavior consists mainly of the two-column registration view collapsing at 860 px and `.grid-2` collapsing at 520 px. The registration page uses a desktop full-viewport split with separately scrolling map/form columns. Other layouts depend on wrapping and `auto-fill`; there is no explicit small-phone content/action strategy or declared browser/device matrix.

Current state handling includes skeletons, empty states, native required validation, disabled submit states, and inline success/error messages. Important gaps found from source review:

- Most form labels are not programmatically associated with controls; the custom autocomplete lacks combobox/listbox ARIA state and active-descendant semantics.
- Center-list actions nest `<button>` elements inside links, creating invalid interactive nesting.
- Alerts and asynchronous results are not announced with live regions; loading skeletons have no status semantics and animate without a reduced-motion fallback.
- The clickable/drag-enabled Leaflet map has no equivalent keyboard-first coordinate/location flow.
- Inputs have focus treatment, but buttons, links, navigation, and selectable supply cards lack an intentional `:focus-visible` system.
- Image failures are hidden rather than represented; map/geolocation and initial form-data failures are partly swallowed.
- Color, urgency, selection, and emoji usage need contrast and non-color/non-visual checks.
- The only responsive breakpoints do not establish target devices, touch-target expectations, table behavior, or robust toolbar behavior on very narrow screens.
- There are no frontend tests, accessibility automation, linting, formatting, coverage, or explicit type-check command. The configured build is the only available project verification command.

#### Confirmed visual-direction requirement: Kanagawa Dragon

The maintainer has reconfirmed that the frontend design palette **MUST be Kanagawa Dragon**. This is a fixed dark visual-direction requirement, not an open palette question, and no light-mode alternative is part of this design scope. Typography, composition, brand marks, imagery, density, and the semantic use of colors remain design work, but future directions and Google Stitch screens must stay within this palette. That direction confirmation was distinct from the final approval of the complete canonical screen set, which was subsequently recorded on 2026-08-15.

The canonical upstream source is `rebelot/kanagawa.nvim`. It describes `dragon` as its late-night variant and distinguishes literal `PaletteColors` from semantic `ThemeColors`. Evidence was verified on 2026-08-15 against upstream commit `bb85e4bfc8d89b0e62c8fa53ccdd13d12e2f77b3` dated 2026-05-10:

- Repository and variant documentation: <https://github.com/rebelot/kanagawa.nvim/tree/bb85e4bfc8d89b0e62c8fa53ccdd13d12e2f77b3>
- Exact literal palette definitions: <https://github.com/rebelot/kanagawa.nvim/blob/bb85e4bfc8d89b0e62c8fa53ccdd13d12e2f77b3/lua/kanagawa/colors.lua>
- Upstream Dragon semantic mapping: <https://github.com/rebelot/kanagawa.nvim/blob/bb85e4bfc8d89b0e62c8fa53ccdd13d12e2f77b3/lua/kanagawa/themes.lua>

The Dragon-specific literal source colors are:

| Source family | Exact upstream colors |
|---|---|
| Background scale | `dragonBlack0 #0d0c0c`, `dragonBlack1 #12120f`, `dragonBlack2 #1D1C19`, `dragonBlack3 #181616`, `dragonBlack4 #282727`, `dragonBlack5 #393836`, `dragonBlack6 #625e5a` |
| Foreground and neutrals | `dragonWhite #c5c9c5`, `dragonGray #a6a69c`, `dragonGray2 #9e9b93`, `dragonGray3 #7a8382`, `dragonAsh #737c73` |
| Greens and aqua | `dragonGreen #87a987`, `dragonGreen2 #8a9a7b`, `dragonAqua #8ea4a2` |
| Blue, teal, violet, pink | `dragonBlue #658594`, `dragonBlue2 #8ba4b0`, `dragonTeal #949fb5`, `dragonViolet #8992a7`, `dragonPink #a292a3` |
| Warm accents | `dragonRed #c4746e`, `dragonOrange #b6927b`, `dragonOrange2 #b98d7b`, `dragonYellow #c4b28a` |

The upstream Dragon theme also references shared Kanagawa palette entries for selections, popups, diagnostics, diffs, and terminal roles—for example `waveBlue1 #223249`, `waveBlue2 #2D4F67`, `samuraiRed #E82424`, `roninYellow #FF9E3B`, `springGreen #98BB6C`, and `waveAqua1 #6A9589`. Those are canonical source values used by the upstream Dragon mapping; they do not automatically define this product's web roles.

These exact values are **source colors, not approved semantic web-token assignments**. The Stitch design system and reviewed screens must explicitly map them to product roles such as canvas, surface, elevated surface, body text, muted text, border, primary action, hover, focus ring, success, warning, error, and disabled state. Palette adoption does not waive contrast, visible-focus, error-state, or non-color-cue requirements. Although the upstream README claims WCAG 2.1 AA contrast for its editor theme, that claim does not prove every new web pairing: semantic combinations must be measured independently, and interaction states must be verified in the later implementation.

#### What Impeccable currently is

Impeccable is primarily **development-time design guidance delivered as an AI coding-agent skill**, not a React/Astro component library and not a browser runtime dependency. Its current workflow captures product context in `PRODUCT.md`, visual context in `DESIGN.md`, provides a shared design vocabulary, can shape or critique work, and can optionally use browser-connected Live Mode to write accepted variants back to source. It also ships a separate deterministic detector CLI and provider-native edit hooks.

Official evidence as inspected on 2026-08-15:

- The official site describes a single `impeccable` skill, design context, 23 commands, Live Mode, and a deterministic detector: <https://impeccable.style/> and <https://impeccable.style/tutorials/getting-started>.
- The new-work workflow explicitly asks for a human direction choice and renders a system board/first-screen mock before code: <https://impeccable.style/docs/new-work>.
- The repository is Apache-2.0 licensed: <https://github.com/pbakaus/impeccable/blob/main/LICENSE>.
- Inspected `main` was commit `7b646bafd60b9dd9828ce5c4c1a25691702c9e92` dated 2026-08-14: <https://github.com/pbakaus/impeccable/commit/7b646bafd60b9dd9828ce5c4c1a25691702c9e92>.
- The latest GitHub skill release was `skill-v4.1.1`, published 2026-08-14: <https://github.com/pbakaus/impeccable/releases/tag/skill-v4.1.1>.
- The separately published npm CLI reported `impeccable@3.6.0`, Apache-2.0, with Node `>=22.18.0`. The official homepage's install copy says Node 22.12+, so the package engine is the safer exact constraint. This repository declares Node `>=20`, but the current machine is Node `v24.18.0` and satisfies the tool requirement.

Installation is harness-oriented: `npx impeccable install` detects providers and can write project- or user-scoped skill/hook files; OpenCode is supported. Alternatives include a general skills installer, manual provider files, or vendoring/submodule linkage. `/impeccable init` then writes design context. Project installation may add agent configuration, hooks, `.impeccable` state, `PRODUCT.md`, and `DESIGN.md`; commands such as Live Mode and polish can modify application source.

Therefore, Impeccable should be treated as an **optional project-scoped agent skill/design-quality tool plus optional detector in development/CI**, not added to `apps/web/package.json` as an application dependency. No Impeccable skill is currently installed in the project or the discovered global OpenCode skill directory. Installation and initialization should occur only after proposal/design approval because they create repository/tooling artifacts, and Live Mode is unsuitable for this read-only phase because it requires the app to run and writes accepted changes to source.

#### Superseded history: what OpenPencil provided during investigation

> **Superseded on 2026-08-15.** The following findings accurately document the former investigation. They are not the active authoring workflow, evidence gate, or next action, and they must not be attributed to Google Stitch.

Two distinct interfaces were investigated and were not conflated:

1. **Installed CLI:** the executable `openpencil` resolves to `C:\Users\Juan\scoop\apps\nodejs-lts\current\bin\openpencil.ps1` and reports `@open-pencil/cli` **v0.13.2**. Its discovered top-level interface is `analyze`, `convert`, `eval`, `export`, `find`, `formats`, `info`, `lint`, `query`, `node`, `pages`, `selection`, `tree`, and `variables`. It reads `.fig` and `.pen`, writes `.fig`, exports PNG/JPG/WEBP/SVG/PDF and node/selection JSX, analyzes colors/typography/spacing/component clusters, and lints with `recommended`, `strict`, or `accessibility` presets. `eval` can execute Figma Plugin API JavaScript and only persists when `--write` or `--output` is requested. Commands can inspect files offline; app-backed selection or omitted-file operation requires a running OpenPencil app. The npm registry currently lists v0.14.0 (MIT, published four days before inspection), so the local CLI is one minor version behind: <https://www.npmjs.com/package/@open-pencil/cli> and <https://github.com/open-pencil/open-pencil>.
2. **Configured OpenPencil MCP design server:** the session exposes rich document-editing operations (create/open/save documents, render JSX, create and update nodes, auto-layout, tokens/variables, component analysis, images/icons, exports, lint-like analyses, and viewport/selection operations). It is not the CLI. All attempted document queries returned the explicit error that the desktop app is not connected or no document is open; no retry or app launch was attempted. Its configured file sandbox permits open/save paths only under `D:\cursos\FinanzApp`, not this repository. This interface is therefore explicitly out of the planned design path and is not a blocker for the CLI route.

At that time, OpenPencil was evaluated as a possible source for donor-journey wireframes, responsive comps, a system/token board, reusable component patterns, and annotated interaction states before code. The former plan required CLI-authored and CLI-validated repository artifacts under `design/`: native `.fig` source plus reviewable exports such as PNG, PDF, or SVG. That route was blocked because the installed CLI could not safely bootstrap the first native document offline. It has now been replaced by the active Google Stitch evidence model described above.

CodeGraph was used first for architecture, call paths, API blast radius, routes, and component flows. It did not return raw CSS/geocode content, so those two already-identified files were read directly as a bounded fallback.

### Affected Areas

- `apps/web/src/layouts/Base.astro` — navigation, page shell, metadata, skip-link/focus structure, and responsive layout authority.
- `apps/web/src/pages/` — route-level information architecture and journey entry points.
- `apps/web/src/components/CentrosList.jsx` — discovery/filter journey, result states, action hierarchy, and invalid nested interactions.
- `apps/web/src/components/CentroDetalle.jsx` — center trust information, supplies visualization, and mutation workflows.
- `apps/web/src/components/NuevoCentroForm.jsx` — high-friction center registration flow and map/form sequencing.
- `apps/web/src/components/NuevaNecesidadForm.jsx` — need-publication copy, validation, and center selection.
- `apps/web/src/components/Autocomplete.jsx` — keyboard behavior and missing combobox semantics.
- `apps/web/src/components/MapaUbicacion.jsx` — geolocation, map accessibility, OSM dependency, and responsive composition.
- `apps/web/src/styles/global.css` — existing tokens, generic visual system, responsiveness, focus, motion, and component primitives.
- `apps/web/src/lib/api.js` — direct REST coupling, environment boundary, errors, and currently unused needs-list/status capabilities.
- `apps/web/src/lib/geocode.js` — direct browser-side Nominatim dependency.
- `apps/api/src/routes/` and `apps/api/src/models/` — source of available fields, validation, states, and trust constraints that design must not invent around.
- `design/` — current evidence contract and versioned Stitch resource manifest with canonical/rejected lineage, visual review scope, and pending gates.
- Future `PRODUCT.md` and `DESIGN.md` — team-versioned Impeccable context after design approval, not created in this phase.

### Approaches

1. **Donor-journey, comp-first design foundation (recommended)** — Bound the change to home/landing, API-supported center discovery/filtering, and donor-safe center detail; create a governed Google Stitch project and Kanagawa Dragon design system; generate and review mobile-first and wider screens; record stable resource lineage and design-readiness evidence under `design/`; then use Impeccable as an agent-side critique/documentation/detector layer after design approval and before later implementation, with runtime checks reserved for implementation acceptance.
   - Pros: honors the requirement for actual design before code; has a confirmed audience, journey, trust/privacy model, palette, responsive priority, data boundary, and evidence route; produces inspectable visual evidence; keeps Impeccable in its correct development-tool role; supports later delivery as autonomous auto-chained review units.
   - Cons: Stitch resources are remote rather than repository-native editable source; accessibility and runtime behavior require later implementation validation; Impeccable installation remains a later explicit tooling change.
   - Effort: Medium for discovery/design, High for the eventual whole-frontend implementation.

2. **Incremental page-by-page modernization** — Preserve more of the present IA and redesign the donor landing, discovery, and center-detail pages separately, validating each Stitch screen and its design-readiness evidence before moving to the next. Apply Impeccable critique/audit after each approved page rather than establishing the donor journey as one coherent prototype.
   - Pros: smaller decision surface, easier validation with users, lower per-slice implementation risk, and naturally compatible with the 800-line auto-chain budget.
   - Cons: can entrench the currently incomplete navigation and generic identity; repeated local decisions may drift without an early product/design foundation; cross-journey trust and content patterns emerge late.
   - Effort: Medium per journey; total effort may become High through repetition.

3. **Impeccable-led code-first refinement** — Install the project-scoped skill, initialize context, run shape/polish/live workflows against current pages, and use Stitch mainly to document or review the resulting implementation.
   - Pros: fastest path to visible improvements and leverages the existing working UI.
   - Cons: conflicts with the maintainer's requirement for actual design before implementation; requires running the app; accepted Live Mode changes write source; risks polishing an unapproved IA and trust model; tooling installation changes the repository. It is not appropriate under the present constraints.
   - Effort: Low to start, but potentially expensive rework.

### Recommendation

Choose **Approach 1** with the donor journey as the bounded scope and Kanagawa Dragon as the mandatory palette constraint; do not invent its semantic token mapping before prototyping. Use this sequence:

1. **Proposal:** define the donor-only change, explicit later-phase non-goals, unverified-center language, approximate-location/contact-reveal privacy behavior, current-API boundary, mobile-first requirement, Kanagawa Dragon constraint, and repository `design/` artifact contract.
2. **Stitch project:** maintain the recorded private project and its stable ID.
3. **Design system:** maintain explicit Kanagawa Dragon asset consumption while documenting that project-level `designTheme` binding is unproven.
4. **Screen generation and review:** maintain the complete canonical mobile and Desktop/Wide candidate set; keep unsupported-metadata and light-canvas attempts non-canonical.
5. **Design readiness:** maintain the repository-versioned manifest, existing measured contrast evidence, review that canonical candidates represent current-API and privacy/trust constraints, and the final explicit human approval recorded on 2026-08-15. Do not treat Stitch screens as runtime or accessibility proof.
6. **Implementation and acceptance:** with design readiness passed, implementation may begin under the approved contract. Add Impeccable only as project-scoped, versioned development tooling, capture `PRODUCT.md`/`DESIGN.md`, then scope implementation into testable auto-chained units under the 800-line review budget. Before acceptance or release, verify actual semantic contrast, keyboard/focus, real `aria-live` and focus management, reduced motion, 320 px reflow and tablet transitions, live API fidelity, and privacy enforcement.

This treats Stitch as remote structural/visual design evidence, post-implementation checks as behavioral proof, Impeccable as later design guidance and quality pressure, and Astro/React as the implementation target.

#### Remaining questions after proposal readiness

These items should be resolved in proposal, specification, or design, but none requires inventing a new product audience, journey, trust boundary, or data capability before a bounded proposal can be written.

| Decision area | Remaining decision |
|---|---|
| Contact reveal | Define the explicit control, disclosure copy, and whether the action reveals both contact name and phone together. The current API supports both fields; no new data is assumed. |
| Approximate location | Define whether the initial donor view uses department/municipality text, a deliberately coarse map, or both. Precise coordinates must not appear initially. |
| Filter set | Confirm the first-slice presentation of the current API's department and municipality filters; unsupported search, distance, verification, or inventory filters remain out of scope. |
| Accessibility target | Set the exact browser/device matrix and conformance target while preserving the already-required contrast, focus, error, reduced-motion, touch, keyboard, and non-color validation. |
| Visual system detail | Select typography, imagery policy, logo treatment, composition, and semantic Kanagawa Dragon token assignments within the confirmed community-oriented, trustworthy, non-dramatized character. |
| Stitch evidence record | Keep stable project/design-system/screen IDs, rejection decisions, and visual review scope current; reserve runtime proof for implementation acceptance. |
| Impeccable governance | Pin the approved team version and decide whether its detector is advisory or a later CI gate; project scope and non-runtime status are already decided. |

### Risks

- The donor slice has explicit unverified-center and privacy presentation rules, but the product still lacks verification, moderation, and role enforcement; design must not imply those capabilities exist.
- Even the bounded landing/discovery/detail slice may exceed the 800-line review budget once shared tokens, accessibility states, and responsive behavior are included; `auto-chain` should split only if the proposal/tasks forecast confirms the risk.
- Superseded OpenPencil history remains in this document for audit accuracy; readers may mistake it for active guidance unless they follow the current-status and superseded-history labels.
- Stitch does not provide the former contract's repository-native editable source or CLI validation parity; design readiness depends on stable resource lineage and design review records, while runtime proof remains a later implementation-acceptance gate.
- Impeccable skill v4.1.1 and CLI v3.6.0 have separate release/version tracks; treating them as one package version will create false assumptions.
- Impeccable commands can write context, hooks, state, and application source; design approval now permits the planned project-scoped tooling step, but each write must still follow the approved implementation scope and repository controls.
- Direct API and third-party map/geocode coupling still requires explicit loading, failure, low-connectivity, and contract-compatible fixture states in prototypes and later tests.
- No automated tests or accessibility tooling currently protect a later redesign.
- Treating upstream Kanagawa names or editor-theme mappings as ready-made web semantics could create inaccessible text, focus, disabled, or error combinations; each product role must be measured independently from Stitch generation.
- The current API returns precise coordinates and contact fields without a dedicated privacy projection; the first frontend slice must enforce approximate-first and explicit-reveal behavior without claiming backend access control.
- Labeling centers unverified reduces implied endorsement but does not create verification, moderation, or fraud prevention; those capabilities remain later-phase product risks.

### Ready for Proposal

**Yes.** The authoritative decisions are sufficient for a bounded donor-journey proposal: audiences are known, the first journey and non-goals are explicit, mobile-first behavior and visual character are set, Kanagawa Dragon is mandatory, trust/privacy presentation is constrained, current API compatibility is required, the Stitch evidence model is defined without invented IDs, and Impeccable has a later project-scoped role. The remaining questions can be resolved transparently during Stitch design and design-readiness review without inventing product scope or backend capabilities.
