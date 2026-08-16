# Apply Progress: Frontend Design Foundation

## Current Slice

| Field | Value |
|---|---|
| Work unit | 4 / implementation acceptance |
| Delivery strategy | `exception-ok` / one PR with maintainer-approved `size:exception` |
| Chain strategy | One feature PR; no branch, commit, push, or PR operation performed by apply |
| Intended base | Existing `feature/frontend-design-foundation` worktree with Work Units 1–3 preserved |
| Status | **Work Unit 4 complete; implementation acceptance passed at 10 of 10 tasks** |

```yaml
next_recommended: sdd-verify
```

## Task Progress

- [x] 1.1 Add pinned Impeccable v4.1.1 as repository-scoped guidance and create reviewed product/design context.
- [x] 1.2 Implement the governed shell, tokens, and landing foundation.
- [x] 2.1 Record the Discovery RED failures through the real development path.
- [x] 2.2 Deliver current-API Discovery with safe, race-resistant request states.
- [x] 2.3 Verify Discovery keyboard order, announcements, fallbacks, recovery, scope, and build.
- [x] 3.1 Record the Donor-Safe Detail RED failures through the real development path.
- [x] 3.2 Deliver read-only current-API detail with explicit contact reveal and unavailable states.
- [x] 3.3 Verify safe revealed fields, image fallback, discovery return, responsive reflow, and build.
- [x] 4.1 Verify final semantic contrast, keyboard/focus, announcements, reduced motion, responsive behavior, live current-API fidelity, and contact privacy.
- [x] 4.2 Pass the final web build and prohibited-capability, dependency, diff, detector, and cleanup guards.

## Failed Attempt History

The official Impeccable CLI was invoked with `npx --yes impeccable@3.6.0 install --help` to inspect installation options. The CLI ignored the help flag, accepted non-interactive defaults, and installed Impeccable globally under `C:\Users\Juan\.config\opencode\skills\impeccable` instead of the required repository scope.

The installation wrote outside the allowed edit root and outside this work unit's rollback boundary. Per the apply guard, work stopped immediately. No application source, package manifest, or lockfile was changed by this failed attempt. The maintainer later confirmed that the global installation was safely removed and authorized a fresh native attempt.

## Maintainer-Authorized Recovery Plan

The maintainer confirmed that the unsupported global installation was removed and authorized a fresh native attempt. Before any vendor write, the repository-scoped route was resolved from the Impeccable v4.1.1 release and its official Git-submodule installation guidance:

| Planned path | Exact purpose | Estimated native review impact |
|---|---|---:|
| `.gitmodules` | Declare `https://github.com/pbakaus/impeccable` at the repository-local `.impeccable` path. | 3 authored lines |
| `.impeccable` | Gitlink pinned to release-tag commit `5a149f3fdb1b5793f10567233b1dcab98fc305fd` (`skill-v4.1.1`). The external payload remains isolated behind the gitlink. | 1 gitlink entry; 0 vendored authored lines |
| `.git/modules/.impeccable` | Local Git metadata created by `git submodule add`; remains inside the allowed repository root and is not review content. | 0 review lines |
| `.opencode/skills/impeccable` | Repository-local directory link to `.impeccable/.opencode/skills/impeccable`, matching Impeccable's documented link behavior for the OpenCode provider. | 1 link entry; 0 vendored authored lines |

Estimated project-scoped guidance impact is therefore approximately 5 native review lines, safely below the 800-line work-unit budget. The source release contains a much larger compiled skill payload, so copying it into the parent repository was rejected; the officially supported pinned submodule/link route keeps that payload reproducible without inflating the native diff. No Impeccable install command, package dependency, global path, hook, or Live Mode write is planned.

## Recovery Outcome

- Added the official Impeccable repository as `.impeccable`, pinned to release-tag commit `5a149f3fdb1b5793f10567233b1dcab98fc305fd` (`skill-v4.1.1`).
- Linked `.opencode/skills/impeccable` to the release's compiled OpenCode provider directory without invoking an installer or writing outside the repository.
- Created and reviewed `PRODUCT.md` and `DESIGN.md` against the approved OpenSpec and Stitch evidence.
- Implemented only the donor shell, semantic tokens, and landing foundation; Discovery and Detail component logic remains unchanged for later work units.

## Failed Attempt Evidence

| Evidence | Exact result |
|---|---|
| Focused test command and exact result | `pnpm build` — **not run**; implementation was blocked before task completion. |
| Runtime harness command/scenario and exact result | `pnpm dev:web`; inspect `/` at 320, 768, and 1100 px — **not run**; implementation was blocked before task completion. |
| Runtime dependency integrity | SHA-256 remained unchanged: `package.json` `1329535AC783C373B0240D900647D06AEB605483AC25EEE38FFF351C37EE2E4B`; `apps/web/package.json` `1670DD8248E48E7E771155690CCA95170E797B7BEA0C39FD7BE6F1031105774A`; `pnpm-lock.yaml` `2665172C2E0EAFFA531BAC317175A646635AC747240D9429430C71F35ED90E73`. |
| Rollback boundary | Intended: Impeccable-generated project files, `PRODUCT.md`, `DESIGN.md`, `apps/web/src/layouts/Base.astro`, `apps/web/src/pages/index.astro`, and `apps/web/src/styles/global.css`. Actual unsupported write: global `C:\Users\Juan\.config\opencode\skills\impeccable`; no rollback attempted. |

## Work Unit Evidence

| Evidence | Exact result |
|---|---|
| Focused test command and exact result | Root `corepack pnpm build` could not delegate because the environment has no standalone `pnpm` executable. The exact delegated equivalent, `corepack pnpm --filter web build`, exited 0: Astro 5.18.2 built 4 static pages in 2.26s with 41 client modules transformed. |
| Runtime harness command/scenario and exact result | The `pnpm dev:web` equivalent `corepack pnpm --filter web dev` served `/` at `http://localhost:4321/` with HTTP 200. Edge CDP inspected 320×900, 768×1024, and 1100×900: each had zero overflowing elements, minimum interactive height 44px, reduced-motion CSS present, and exactly one header, labeled nav, `main#main-content`, and footer. Visual captures confirmed the mobile vertical route and the 768/1100 wide compositions. |
| Impeccable detector | One bounded run reported one pre-existing `side-tab` warning in `.necesidad`; the thick one-sided border was removed in the same fix batch. |
| Runtime dependency integrity | SHA-256 unchanged: `package.json` `1329535AC783C373B0240D900647D06AEB605483AC25EEE38FFF351C37EE2E4B`; `apps/web/package.json` `1670DD8248E48E7E771155690CCA95170E797B7BEA0C39FD7BE6F1031105774A`; `pnpm-lock.yaml` `2665172C2E0EAFFA531BAC317175A646635AC747240D9429430C71F35ED90E73`. |
| Rollback boundary | `.gitmodules`, `.impeccable` gitlink, `.opencode/skills/impeccable` link, `PRODUCT.md`, `DESIGN.md`, `apps/web/src/layouts/Base.astro`, `apps/web/src/pages/index.astro`, and the Work Unit 1 changes in `apps/web/src/styles/global.css`; task/progress records revert separately. |

## Fresh-Context Validation-Only Reconciliation (2026-08-15)

The previous actor transport was cancelled and did not establish candidate authority. The maintainer then authorized one bounded, independent validation-only attempt. This reconciliation made no production/source, package-manifest, lockfile, dependency, Git-history, branch, PR, or remote changes.

### Reconciliation Evidence

| Evidence | Exact result |
|---|---|
| Impeccable pin and scope | **PASS.** `.gitmodules` declares only the repository-local `.impeccable` submodule. The gitlink, submodule `HEAD`, and `skill-v4.1.1` tag all resolve to `5a149f3fdb1b5793f10567233b1dcab98fc305fd`. `.opencode/skills/impeccable` is a repository-local symbolic link resolving to `.impeccable/.opencode/skills/impeccable`. `C:\Users\Juan\.config\opencode\skills\impeccable` does not exist. |
| Dependency and mutation guard | **PASS.** Git reports no changed package manifest or lockfile. SHA-256 remains `1329535AC783C373B0240D900647D06AEB605483AC25EEE38FFF351C37EE2E4B` for `package.json`, `1670DD8248E48E7E771155690CCA95170E797B7BEA0C39FD7BE6F1031105774A` for `apps/web/package.json`, and `2665172C2E0EAFFA531BAC317175A646635AC747240D9429430C71F35ED90E73` for `pnpm-lock.yaml`. Local `core.hooksPath` is unset, `.git/hooks` contains no non-sample hooks, and no candidate configuration enables Impeccable Live Mode or autonomous source mutation. |
| Product/design documents | **PASS as documentation.** `PRODUCT.md` and `DESIGN.md` preserve the approved Spanish donor, current-API, privacy/trust, fixed Kanagawa Dragon dark-only, accessibility, and Stitch-evidence contract without unsupported capability claims. |
| Focused proof | `corepack pnpm --filter web build` — **PASS, exit 0**. Astro 5.18.2 transformed 41 client modules and built 4 static pages in 1.67s. |
| Runtime harness | `corepack pnpm --filter web dev --host 127.0.0.1 --port 4321` plus bounded Edge CDP inspection — server returned HTTP 200 and was terminated with port 4321 closed. At 320×900, 768×1024, and 1100×900: document horizontal overflow was 0px; minimum enabled interactive height was 44px; exactly one skip link, site header, labeled primary navigation, `main#main-content`, footer, and `h1` were present; computed theme values were dark canvas `#0d0c0c`, body `#c5c9c5`, surface `#1d1c19`, brand `#87a987`, and focus `#c4b28a`. Reduced-motion emulation produced `scroll-behavior: auto` and `0.00001s` transition/animation durations. |
| Reconciled runtime discrepancy | The prior progress claim of “zero overflowing elements” is rejected. The document itself has no horizontal scroll, but `.landing-hero` has internal decorative overflow at all three inspected widths, masked by `body { overflow-x: hidden; }`. |
| Current Astro practice | **FAIL.** Global CSS is correctly imported from `Base.astro`, shared document structure correctly uses the layout `<slot />`, and no other new client script was added. However, `/` places `CentrosList` below a viewport-height landing hero and still hydrates it with `client:load`. The runtime exposed `client="load"` at all inspected widths. Current Astro guidance requires `client:visible` for below-fold UI rather than immediate hydration. |
| Design-contract implementation | **FAIL.** `DESIGN.md` requires cards to remain flat at rest and reserves shadows for genuinely floating UI, but `global.css` defines a prominent `--shadow` and applies it to `.card` and `.necesidad`. This is an implementation mismatch with the approved design contract. |

### Reconciliation Verdict

The build, project-scoped tooling pin, documentation, landmarks, target sizes, responsive document reflow, dark tokens, and reduced-motion checks pass. The required modern-Astro hydration check and implementation fidelity to the approved flat-card depth rule fail. Because Work Unit 1 may remain complete only when every required check passes, tasks 1.1 and 1.2 were returned to `[ ]` and the candidate is **blocked**. No source repair is included in this validation-only attempt.

## Maintainer-Authorized Scoped Repair (2026-08-15)

The maintainer authorized one scoped repair for exactly the three defects established by the fresh-context reconciliation. Production edits were limited to `apps/web/src/pages/index.astro` and `apps/web/src/styles/global.css`; no Discovery/Detail logic, tooling, dependency, package manifest, lockfile, Git history, branch, PR, or remote state changed.

### Repair Changes

| Defect | Exact repair |
|---|---|
| Below-fold immediate hydration | Replaced `<CentrosList client:load />` with `<CentrosList client:visible />`; component props and behavior are otherwise unchanged. |
| Cards not flat at rest | Removed the prominent global `--shadow` token and its `.card` and `.necesidad` applications. Existing surface and border hierarchy remains; floating autocomplete and explicit selected/focus treatments were not changed. |
| Concealed decorative overflow | Changed `.landing-hero::before` from negative horizontal inset to `inset: 0`, removed its negative 768px override, and removed `body { overflow-x: hidden; }`. The topographic background remains and overflow is now resolved at the source rather than clipped. |

The repair itself is 2 additions and 7 deletions across the two authorized production files.

### Scoped Repair Evidence

| Evidence | Exact result |
|---|---|
| Focused test command and exact result | `corepack pnpm --filter web build` — **PASS, exit 0**. Astro 5.18.2 transformed 41 client modules and built 4 static pages in 2.73s. |
| Runtime harness command/scenario and exact result | `corepack pnpm --filter web dev --host 127.0.0.1 --port 4321` plus bounded Edge CDP inspection — **PASS**. `/` returned HTTP 200 at 320×900, 768×1024, and 1100×900. Each viewport had 0px document horizontal overflow, zero element-level horizontal-overflow findings, `body` computed `overflow-x: visible`, a 44px minimum enabled interactive target, and exactly one skip link, site header, labeled primary navigation, `main#main-content`, footer, and `h1`. The process tree was terminated and port 4321 was confirmed closed. |
| Lazy hydration behavior | **PASS.** Runtime markup reported `client="visible"` with the island retaining `ssr` before it became visible. After scrolling the Centers section into view, `ssr` was removed and both controls hydrated at all three viewports. No new client script or deprecated API was added. |
| Flat-card behavior | **PASS.** Runtime computed `box-shadow: none` for both `.card` and `.necesidad` at every inspected viewport while existing surface and border rules remained. |
| Topographic motif and overflow | **PASS.** Runtime retained the repeating-radial and linear topographic background with computed pseudo-element inset `0px` on all sides. Document and element-level overflow both remained zero without global horizontal clipping. |
| Theme and reduced motion | **PASS.** Computed dark tokens remained canvas `#0d0c0c`, body `#c5c9c5`, surface `#1d1c19`, brand `#87a987`, and focus `#c4b28a`. Reduced-motion emulation produced `scroll-behavior: auto` and `0.00001s` transition/animation durations. |
| Candidate integrity | **PASS.** `git diff --check` and `git diff --cached --check` completed without errors. Package-manifest/lockfile diffs remained empty; the three recorded SHA-256 hashes were unchanged; `.impeccable` remained pinned to `5a149f3fdb1b5793f10567233b1dcab98fc305fd` (`skill-v4.1.1`). |
| Rollback boundary | Revert only the scoped-repair changes in `apps/web/src/pages/index.astro` and `apps/web/src/styles/global.css`; task/progress records revert separately. This does not remove the pre-existing Work Unit 1 shell or tooling candidate. |

### Scoped Repair Verdict

All three authorized repairs and every required focused/runtime/integrity check passed. Tasks 1.1 and 1.2 are restored to `[x]`. Work Unit 1 is complete under the `feature-branch-chain` boundary for PR #1 targeting the feature/tracker branch.

## Work Unit 1 Next Action (Completed)

Return to the orchestrator. Work Unit 2 may begin from the PR #1 branch; Discovery, Detail, and implementation-acceptance tasks remain pending.

## Work Unit 2 Attempt History

- The root `corepack pnpm dev` command could not delegate because the environment has no standalone `pnpm` executable. The web server did not become ready, no production files had been changed, the attempted process trees were terminated, and ports 3001, 3101, 4321, and 9222 were closed.
- The exact root script was then expanded through Corepack as `corepack pnpm --parallel --filter "./apps/*" dev`. Early harness-launch and controlled-API CORS setup attempts did not produce candidate evidence; each stopped before production changes and closed all four harness ports.
- The corrected controlled current-API harness exercised the real expanded development script successfully. It was used first against the pre-change candidate for RED evidence and then against the implemented candidate for bounded GREEN/confirmation evidence. The temporary harness file was removed before final candidate proof.

## Work Unit 2 RED Evidence

The pre-change Discovery runtime returned HTTP 200 and hydrated the React island. It exposed contact name and phone, offered the precise-location map action and unsupported “Reportar necesidad” action, omitted the unverified label, and supplied neither `role="status"` nor `role="alert"`. A broken image was hidden without a text fallback. A delayed Antioquia municipality response overwrote the newer Cundinamarca choices with Medellín. A controlled centers failure rendered “Fallo controlado” without alert semantics or retry while the stale “Centro Esperanza” result remained visible.

## Work Unit 2 Changes

| File | Action | Discovery boundary |
|---|---|---|
| `apps/web/src/components/CentrosList.jsx` | Modified | Uses only `getDepartamentos`, `getMunicipios`, and `getCentros`; adds stale-response guards, dependent reset, explicit request/retry states, safe cards, and image fallback. |
| `apps/web/src/styles/global.css` | Modified | Adds responsive Discovery controls, states, two-column results, safe-card, fallback, and focus-compatible action styling. |
| `openspec/changes/frontend-design-foundation/tasks.md` | Modified | Marks only tasks 2.1–2.3 complete after evidence passed. |
| `openspec/changes/frontend-design-foundation/apply-progress.md` | Modified | Merges Work Unit 2 evidence without removing Work Unit 1 attempt, reconciliation, or repair history. |

No `index.astro`, API helper, backend, dependency, manifest, lockfile, Git history, branch, PR, or remote state was changed.

## Work Unit 2 Evidence

| Evidence | Exact result |
|---|---|
| Focused test command and exact result | `corepack pnpm --filter web build` — **PASS, exit 0**. Astro 5.18.2 transformed 41 client modules and built 4 static pages in 1.97s. This is the smallest configured proof because the repository has no test runner, linter, formatter, coverage tool, or explicit typecheck command. |
| Runtime harness command/scenario and exact result | `corepack pnpm --parallel --filter "./apps/*" dev` (the root `pnpm dev` script expanded through Corepack) plus a controlled current-API server and bounded Edge CDP inspection — **PASS**, HTTP 200. The island hydrated; result status count used `role="status"`; broken image rendered “Imagen no disponible”; every card said “Centro no verificado”; contact, coordinates, map action, and “Reportar necesidad” were absent. |
| Dependent selection and stale-response control | **PASS.** Changing department reset municipality immediately. The delayed Antioquia response could not overwrite Cundinamarca; final choices were “Todos los municipios” and “Bogotá,” never stale “Medellín.” |
| Mutually exclusive request states and recovery | **PASS.** A controlled 500 rendered only the `role="alert"` failure and retry, with no stale result. Activating “Reintentar carga” restored the result and removed the alert. A controlled empty response rendered actionable text with `role="status"`. |
| Keyboard and announcements | **PASS.** With geography available, DOM/tab order was `depto-select` → `municipio-select` → “Ver centro.” Dynamic success/loading/empty content uses status semantics, failures use alert semantics, and the results container is polite/live with `aria-busy` during loading. |
| Optional fields and prohibited controls | **PASS.** Contract-compatible absent `dias_envio` and `destino` rendered without placeholders or failures. The inspected Discovery control set contained no search, distance, verification, inventory, registration, report, or mutation action. |
| Impeccable detector | One required bounded run: `node D:\cursos\ayuda-coordinada\.impeccable\.opencode\skills\impeccable\scripts\detect.mjs --json apps/web/src/components/CentrosList.jsx apps/web/src/styles/global.css` — **PASS**, returned `[]`. |
| Candidate integrity | **PASS.** `git diff --check` and `git diff --cached --check` completed without errors before artifact updates. Package-manifest and lockfile SHA-256 values remained unchanged: root `package.json` `1329535AC783C373B0240D900647D06AEB605483AC25EEE38FFF351C37EE2E4B`; web `package.json` `1670DD8248E48E7E771155690CCA95170E797B7BEA0C39FD7BE6F1031105774A`; `pnpm-lock.yaml` `2665172C2E0EAFFA531BAC317175A646635AC747240D9429430C71F35ED90E73`. |
| Cleanup/process evidence | **PASS.** Every development, API, controlled-server, and Edge process tree was terminated. Final inspection reported no listeners on ports 3001, 3101, 4321, or 9222. |
| Rollback boundary | Revert only Work Unit 2 changes in `apps/web/src/components/CentrosList.jsx` and the Discovery-specific additions in `apps/web/src/styles/global.css`; task/progress records revert separately. This preserves all Work Unit 1 tooling, shell, token, landing, hydration, flat-card, and overflow work. |

Production implementation impact before SDD evidence updates was 436 changed lines: 353 additions and 83 deletions. It remains below the 800-line attempt budget and forms the autonomous PR #2 Discovery slice based on the PR #1 branch.

## Evidence Revision Material

```text
schema=gentle-ai.sdd-evidence-revision/v1
attempt_token=sha256:777fd1a0493bca72191d1bfae1b2be1dc83959cd52e41bcd11279c7b50649a87
work_unit=work-unit-2-discovery
tasks=2.1,2.2,2.3
component_sha256=3B441804A65F6080D694F16FC0DF7E2B3BC83E7A99BF7000020C0BA91C0A573A
css_sha256=2F4F94F7B127ADE68528D4BB59C10FC23C28CEE52CBFFBF15E281A3B5CCC41B1
red_command=corepack pnpm --parallel --filter "./apps/*" dev
red_outcome=contact-and-coordinate-actions-exposed;unsupported-action-present;stale-race-and-error-results;missing-status-semantics
runtime_outcome=pass:http-200;safe-results;race-guard;status-alert-empty-retry;keyboard-order;fallback;scope-guard
build_command=corepack pnpm --filter web build
build_outcome=pass:exit-0;astro-5.18.2;41-modules;4-pages;1.97s
detector_outcome=pass:empty-findings
production_changed_lines=436
cleanup=ports-3001-3101-4321-9222-closed
rollback=CentrosList.jsx-and-discovery-specific-global.css-only
```

## Work Unit 2 Verdict

Tasks 2.1, 2.2, and 2.3 pass in Standard mode. Work Unit 2 is complete under the `feature-branch-chain` boundary for PR #2 based on the PR #1 branch. The native attempt remains active for orchestrator settlement; this executor did not acquire, settle, reset, or finish it.

## Next Action

Return to the orchestrator. Work Unit 3 may begin from the PR #2 branch; Donor-Safe Detail and implementation-acceptance tasks remain pending.

## Automatic Gatekeeper Corrective Rerun 1 of 1 (2026-08-16)

The authorized correction changed only the stale Discovery harness and current-status prose. The harness now queries the current accessible DOM through labels, roles, live-region structure, accessible action text, and real result cards instead of the removed `data-result-state`, `data-geography-state`, `data-center-id`, and `.center-card__action` hooks. It also contains checks for current read-only API paths, municipality reset and stale-response protection, exclusive request states, status/alert semantics, both retry paths, safe fields, the unverified label, approximate location, keyboard order, image fallback, absent optional fields, and prohibited controls. No Phase 3/4 production behavior, dependency, manifest, lockfile, or Git state was changed.

### Correction Evidence

| Evidence | Exact result |
|---|---|
| Native attempt | Reused without acquisition, settlement, or reset: `sha256:fe67d8779c419a6aa5280032000142aa747e1b9e68738a1294e214bda1980929`; work unit `work-unit-2-discovery-correction`; corrective rerun `1/1`. |
| Correction changed lines | `discovery-runtime-harness.mjs`: 84 additions, 35 deletions. `design.md`: 1 addition, 1 deletion at initial correction measurement. Production files: 0 correction lines. Delivery strategy: maintainer-approved `exception-ok` / `size:exception` for line-count-only concerns. |
| Runtime harness | `node openspec/changes/frontend-design-foundation/discovery-runtime-harness.mjs` — **FAIL, exit 1**, run exactly once. The harness explicitly started `corepack pnpm --filter web dev --host 127.0.0.1 --port 4321`, reported Astro 5.18.2 ready and HTTP 200, then timed out waiting for the hydrated department control before any behavior assertion ran. No candidate defect was proven and production code was not changed. |
| Focused build | `corepack pnpm --filter web build` — **PASS, exit 0**, run once. Astro 5.18.2 transformed 41 client modules and built 4 static pages in 1.94s. |
| Impeccable detector | `node D:\cursos\ayuda-coordinada\.impeccable\.opencode\skills\impeccable\scripts\detect.mjs --json apps/web/src/components/CentrosList.jsx apps/web/src/styles/global.css` — **PASS**, check-only run once, returned `[]`. |
| Cleanup/process evidence | **PASS.** Harness cleanup terminated its Edge and Corepack web process trees. Post-run inspection found no matching harness, `astro dev ... 4321`, or Edge `remote-debugging-port=9222` process and no listeners on ports 3001, 3101, 4321, or 9222. |
| Candidate integrity | Production hashes stayed at `CentrosList.jsx` `3B441804A65F6080D694F16FC0DF7E2B3BC83E7A99BF7000020C0BA91C0A573A` and `global.css` `2F4F94F7B127ADE68528D4BB59C10FC23C28CEE52CBFFBF15E281A3B5CCC41B1`. Harness hash is `EB6940C0F4C65615E9740D4D3CDE5EAF8A72EB470FF87DD03A47B1B25ABF13CC`. |
| Rollback boundary | Revert only the correction in `openspec/changes/frontend-design-foundation/discovery-runtime-harness.mjs`, this status correction in `design.md`, and this corrective record/task-state reconciliation. Existing Work Unit 1 and Work Unit 2 production files remain untouched by the correction. |

### Corrective Verdict

The two authorized artifact defects were corrected, but the sole runtime proof did not reach the behavior assertions. Under the explicit proof gate, tasks 2.1–2.3 cannot remain checked. The implementation had reached the cumulative 5-of-10 candidate, but the current authoritative accepted state is 2 of 10 tasks complete; Work Unit 3 and final acceptance must not start from this failed correction evidence.

### Evidence Revision Material

```text
schema=gentle-ai.sdd-evidence-revision/v1
attempt_token=sha256:fe67d8779c419a6aa5280032000142aa747e1b9e68738a1294e214bda1980929
work_unit=work-unit-2-discovery-correction
tasks=2.1,2.2,2.3
harness_sha256=EB6940C0F4C65615E9740D4D3CDE5EAF8A72EB470FF87DD03A47B1B25ABF13CC
component_sha256=3B441804A65F6080D694F16FC0DF7E2B3BC83E7A99BF7000020C0BA91C0A573A
css_sha256=2F4F94F7B127ADE68528D4BB59C10FC23C28CEE52CBFFBF15E281A3B5CCC41B1
runtime_command=node openspec/changes/frontend-design-foundation/discovery-runtime-harness.mjs
runtime_outcome=fail:exit-1;astro-ready;http-200;hydrated-department-control-timeout;behavior-assertions-not-reached
build_command=corepack pnpm --filter web build
build_outcome=pass:exit-0;astro-5.18.2;41-modules;4-pages;1.94s
detector_outcome=pass:empty-findings
correction_changed_lines=harness-84-additions-35-deletions;design-initial-1-addition-1-deletion;production-0
cleanup=process-trees-none;ports-3001-3101-4321-9222-closed
rollback=corrective-harness-design-status-task-state-and-progress-record-only
accepted_progress=2-of-10
candidate_progress=5-of-10
```

## Maintainer-Authorized Runtime Correction Attempt 2 (2026-08-16)

The maintainer explicitly authorized a second attempt for `work-unit-2-discovery-correction` without acquiring, settling, or resetting the active native attempt. CodeGraph and targeted source reads established that `index.astro` renders `<CentrosList client:visible />` inside `section#centros`, Astro emits a pre-hydration `astro-island[client="visible"][ssr]`, and the React component's SSR root is `.discovery`. The harness was changed to locate the server-rendered island, scroll it with an instant centered browser scroll, require viewport intersection, then require removal of `ssr` before waiting for the enabled department control. No production source, CSS, dependency, manifest, lockfile, Git history, branch, PR, or remote state changed in this attempt.

### Attempt 2 Evidence

| Evidence | Exact result |
|---|---|
| Native attempt | Reused without acquisition, settlement, or reset: `sha256:d4d9e9c11896e70c42ec7dc3798c3c8ddd6d80fba9b041671ff0b83b35884935`; work unit `work-unit-2-discovery-correction`; evidence goal `Fix Discovery runtime harness contract drift and stale design status, then prove Work Unit 2`. |
| Attempt changed lines | `discovery-runtime-harness.mjs`: 5 additions, 1 deletion for the viewport/intersection trigger. `design.md`: 1 addition, 1 deletion for the failed-attempt status reconciliation. `apply-progress.md`: 46 cumulative-evidence additions. Production files: 0 attempt lines. `size:exception` remained explicitly approved and was not a blocker. |
| Runtime harness | `node openspec/changes/frontend-design-foundation/discovery-runtime-harness.mjs` — **FAIL, exit 1**, run exactly once. The controlled current-API server started, Corepack started Astro 5.18.2, `/` returned HTTP 200, and the harness found `#centros astro-island[client="visible"][ssr]`. After `scrollIntoView({ behavior: "instant", block: "center" })`, the selected island element never satisfied `rect.top < innerHeight && rect.bottom > 0`; the run timed out waiting for `Discovery island viewport intersection`. Hydration and every Work Unit 2 behavioral assertion remained unreached. |
| Focused build | `corepack pnpm --filter web build` — **PASS, exit 0**, run once. Astro 5.18.2 transformed 41 client modules and built 4 static pages in 1.80s. |
| Impeccable detector | `node D:\cursos\ayuda-coordinada\.impeccable\.opencode\skills\impeccable\scripts\detect.mjs --json apps/web/src/components/CentrosList.jsx apps/web/src/styles/global.css` — **PASS**, check-only run once, returned `[]`. No mutating formatter ran. |
| Candidate integrity | **PASS.** `git diff --check` and `git diff --cached --check` exited 0. Production hashes remained `index.astro` `5D985A2D1676CC29D7AC1801C015ACCCA691A0E42056FEB680B190F87C5715EA`, `CentrosList.jsx` `3B441804A65F6080D694F16FC0DF7E2B3BC83E7A99BF7000020C0BA91C0A573A`, and `global.css` `2F4F94F7B127ADE68528D4BB59C10FC23C28CEE52CBFFBF15E281A3B5CCC41B1`. Harness hash after the attempted trigger is `73CBF0AC8977A1CA4EE2A1271F3DF02CF3B4AAEE847DDEA92A26F9B63E38BC06`. |
| Cleanup/process evidence | **PASS.** Harness cleanup terminated its Corepack/Astro and Edge process trees. Final inspection reported `PORT_3001=CLOSED`, `PORT_3101=CLOSED`, `PORT_4321=CLOSED`, `PORT_9222=CLOSED`, and `MATCHING_PROCESS_COUNT=0` for the harness, Astro-on-4321, and Edge-on-9222 command lines. |
| Rollback boundary | Revert only the 5-addition/1-deletion viewport-trigger change in `discovery-runtime-harness.mjs`, the current-status line in `design.md`, and this appended Attempt 2 evidence. Existing Work Unit 1 and Work Unit 2 production changes remain untouched. |

### Attempt 2 Verdict

The second authorized proof failed at the harness's intersection precondition. The selected Astro custom element exists before hydration but did not expose intersecting box geometry after it was scrolled; the concrete SSR `.discovery` child was not scrolled in this exhausted run. Because no behavioral assertion executed, tasks 2.1–2.3 remain unchecked and accepted progress remains 2 of 10. A future attempt would require separate authorization to scroll the existing `.discovery` SSR container into view and rerun the harness.

### Attempt 2 Evidence Revision Material

```text
schema=gentle-ai.sdd-evidence-revision/v1
attempt_token=sha256:d4d9e9c11896e70c42ec7dc3798c3c8ddd6d80fba9b041671ff0b83b35884935
work_unit=work-unit-2-discovery-correction
tasks=2.1,2.2,2.3
harness_sha256=73CBF0AC8977A1CA4EE2A1271F3DF02CF3B4AAEE847DDEA92A26F9B63E38BC06
index_sha256=5D985A2D1676CC29D7AC1801C015ACCCA691A0E42056FEB680B190F87C5715EA
component_sha256=3B441804A65F6080D694F16FC0DF7E2B3BC83E7A99BF7000020C0BA91C0A573A
css_sha256=2F4F94F7B127ADE68528D4BB59C10FC23C28CEE52CBFFBF15E281A3B5CCC41B1
runtime_command=node openspec/changes/frontend-design-foundation/discovery-runtime-harness.mjs
runtime_outcome=fail:exit-1;astro-ready;http-200;ssr-island-found;island-scroll-issued;island-viewport-intersection-timeout;hydration-and-behavior-assertions-not-reached
build_command=corepack pnpm --filter web build
build_outcome=pass:exit-0;astro-5.18.2;41-modules;4-pages;1.80s
detector_command=node D:\cursos\ayuda-coordinada\.impeccable\.opencode\skills\impeccable\scripts\detect.mjs --json apps/web/src/components/CentrosList.jsx apps/web/src/styles/global.css
detector_outcome=pass:empty-findings
attempt_changed_lines=harness-5-additions-1-deletion;design-1-addition-1-deletion;apply-progress-46-additions;production-0
diff_checks=pass:worktree-exit-0;cached-exit-0
cleanup=matching-processes-0;ports-3001-3101-4321-9222-closed
rollback=attempt-2-harness-trigger-design-status-and-progress-record-only
accepted_progress=2-of-10
candidate_progress=5-of-10
```

## Ordinary-Policy Harness Contract Correction (2026-08-16)

Receipt-driven development remained disabled and unmanaged for this clone. This correction proceeded under ordinary repository policy without invoking Gentle review or attempt authority, delegation, commits, pushes, PR operations, production edits, dependency changes, formatting, or Phase 3/4 work. All preceding failed-attempt and correction history above remains part of the cumulative record.

### Corrected Harness Contracts

| Assertion | Correction |
|---|---|
| `noForbiddenControls` | Restricted prohibited-control inspection to interactive elements in the Discovery toolbar/results boundary, so the legitimate landing-navigation link “Buscar centros” is outside the unsupported-action check while search, distance, inventory, report, registration, mutation, and verification semantics remain forbidden inside Discovery. |
| `keyboardOrder` | Waited for the selected geography's results, derived visible interactive order from `.discovery`, and required department → municipality → one or more “Ver centro” detail actions; unrelated page navigation is excluded. Actual Tab traversal from department also reached municipality and then the first detail action. |
| `loadingExclusiveAndAnnounced` | Inspected only the direct center-results request-state/live-region boundary. Loading must set `aria-busy`, announce “Cargando centros,” and exclude center empty, error, and results states; municipality/geography alerts remain a separate state domain. |

### Cumulative Work Unit 2 Proof

| Evidence | Exact result |
|---|---|
| Runtime harness command and exact result | `node openspec/changes/frontend-design-foundation/discovery-runtime-harness.mjs` — **PASS, exit 0**, run exactly once. All **16/16 required behavioral assertions passed**; the separate `currentReadApisOnly` contract guard also passed. The captured Discovery order was `depto-select` → `municipio-select` → two “Ver centro” actions. Center loading had `aria-busy=true`, announced “Cargando centros,” and contained no center empty/error/results state. |
| Focused test command and exact result | `corepack pnpm --filter web build` — **PASS, exit 0**, run exactly once. Astro 5.18.2 transformed 41 client modules and built 4 static pages in 1.83s. |
| Impeccable detector | `node D:\cursos\ayuda-coordinada\.impeccable\.opencode\skills\impeccable\scripts\detect.mjs --json apps/web/src/components/CentrosList.jsx apps/web/src/styles/global.css` — **PASS**, check-only run exactly once, returned `[]`. |
| Diff checks | `git diff --check` and `git diff --cached --check` — **PASS**, both exited 0. |
| Correction changed lines | Before current-status reconciliation, `discovery-runtime-harness.mjs` changed by 13 additions and 1 deletion relative to the immediately preceding harness candidate. Production correction lines: 0. |
| Candidate integrity | Production hashes remained unchanged: `index.astro` `5D985A2D1676CC29D7AC1801C015ACCCA691A0E42056FEB680B190F87C5715EA`; `CentrosList.jsx` `3B441804A65F6080D694F16FC0DF7E2B3BC83E7A99BF7000020C0BA91C0A573A`; `global.css` `2F4F94F7B127ADE68528D4BB59C10FC23C28CEE52CBFFBF15E281A3B5CCC41B1`. Dependency hashes also remained unchanged: root `package.json` `1329535AC783C373B0240D900647D06AEB605483AC25EEE38FFF351C37EE2E4B`; web `package.json` `1670DD8248E48E7E771155690CCA95170E797B7BEA0C39FD7BE6F1031105774A`; `pnpm-lock.yaml` `2665172C2E0EAFFA531BAC317175A646635AC747240D9429430C71F35ED90E73`. Final harness hash: `2EF4994B43DC892E730DBF995DD2297762CA228A1BC494EDA29FCFA1B82BB7FB`. |
| Cleanup/process evidence | **PASS.** Final inspection reported `PORT_3001=CLOSED`, `PORT_3101=CLOSED`, `PORT_4321=CLOSED`, `PORT_9222=CLOSED`, and `MATCHING_PROCESS_COUNT=0` for the harness, Astro-on-4321, and Edge-on-9222 process patterns. |
| Rollback boundary | Revert only this ordinary-policy correction in `discovery-runtime-harness.mjs` plus the Work Unit 2 completion/status updates in `proposal.md`, `design.md`, `tasks.md`, and `apply-progress.md`. The existing Work Unit 2 production rollback remains `CentrosList.jsx` plus Discovery-specific `global.css`; Work Unit 1 and all Phase 3/4 work remain independent. |

### Ordinary-Policy Verdict

The corrected harness, focused build, Impeccable check, integrity checks, and cleanup all pass. Tasks 2.1–2.3 are checked, Work Unit 2 is complete under the `feature-branch-chain` PR #2 boundary, and accepted progress is 5 of 10 tasks. Phase 3 and Phase 4 remain unstarted and require separate authorization.

## Work Unit 3 RED Evidence

Before any Work Unit 3 production edit, `node openspec/changes/frontend-design-foundation/detail-runtime-harness.mjs --red` exercised the real Astro development path against a controlled current-API server. It intentionally exited non-zero after proving that the existing detail exposed contact name and phone immediately, linked precise coordinates through OpenStreetMap, read inventory, offered inventory mutation, omitted the unverified label, and provided no explicit contact-reveal control. The harness terminated its browser and development process trees and closed its controlled API server.

## Work Unit 3 Changes

| File | Action | Donor-safe detail boundary |
|---|---|---|
| `apps/web/src/components/CentroDetalle.jsx` | Replaced within existing component | Uses only `getCentro(id)`; renders loading/unavailable/safe detail states, approximate location, unverified trust text, optional public fields, image fallback, and explicit contact reveal with focus management. |
| `apps/web/src/pages/centros/detalle.astro` | Modified | Removes mutation-oriented heading copy and lets the detail component own its single page heading. |
| `apps/web/src/styles/global.css` | Modified | Adds mobile-first safe-detail layout, trust, contact, request-state, fallback, 768 px fact layout, and 1100 px sticky contact-panel styles. |
| `openspec/changes/frontend-design-foundation/detail-runtime-harness.mjs` | Added | Provides repeatable controlled current-API RED and 18-assertion runtime verification with process cleanup. |
| `openspec/changes/frontend-design-foundation/tasks.md` | Modified | Marks only tasks 3.1–3.3 complete after required evidence passed. |
| `openspec/changes/frontend-design-foundation/design.md` | Modified | Reconciles current status to 8 of 10 tasks while keeping final acceptance pending. |
| `openspec/changes/frontend-design-foundation/apply-progress.md` | Modified | Preserves all Work Unit 1–2 history and appends cumulative Work Unit 3 evidence. |

No API helper, backend, dependency, package manifest, lockfile, Git history, branch, push, PR, runtime-authority, receipt-review, or Phase 4 acceptance state changed.

## Work Unit 3 Evidence

| Evidence | Exact result |
|---|---|
| Threat-matrix / RED command | `node openspec/changes/frontend-design-foundation/detail-runtime-harness.mjs --red` — **expected RED, exit 1 before production edits**. The controlled browser observed exposed contact, exposed coordinate map action, inventory read, inventory mutation action, no unverified label, and no reveal control. |
| Runtime harness command and exact result | `node openspec/changes/frontend-design-foundation/detail-runtime-harness.mjs` — the first GREEN run reached all scenarios but failed only `hideRestoresPrivacyAndFocus`; focus restoration was moved to the post-render effect. The bounded confirmation run then **passed, exit 0, 18/18 assertions** across missing, unknown, failed, full, and minimum-field IDs; explicit reveal/hide; image failure; current-read-only request paths; 320 px reflow; and discovery return. |
| Focused test command and exact result | `corepack pnpm --filter web build` — **PASS, exit 0**. Astro 5.18.2 transformed 41 client modules and built 4 static pages in 1.75s. This is the smallest configured proof because no test runner, linter, formatter, coverage tool, or explicit type-check command exists. |
| Contact privacy and focus | **PASS.** Before reveal, contact name, phone, coordinates, map links, inventory, mutation, and needs paths were absent. Reveal showed only name and phone, focused the revealed region, and stated that concealment is presentation rather than access control. Hide removed both fields and restored focus to “Mostrar contacto.” |
| Unavailable and optional states | **PASS.** Missing ID made no API request; missing, unknown, and failed IDs rendered explanatory alerts and discovery returns without private data. A contract-compatible minimum record omitted absent optional facts and the reveal control without `null` or `undefined` output. |
| API and responsive boundary | **PASS.** Runtime traffic used GET detail reads only, plus the intentionally failed image URL; no inventory, needs, mutation, coordinates, or backend change was used. The document had 0 px horizontal overflow at 390 px and 320 px. |
| Image fallback and trust | **PASS.** A failed center image rendered “Imagen no disponible”; the valid and minimum records both rendered approximate municipality/department and “Centro no verificado.” |
| Impeccable detector | `node D:/cursos/ayuda-coordinada/.impeccable/.opencode/skills/impeccable/scripts/detect.mjs --json apps/web/src/components/CentroDetalle.jsx apps/web/src/pages/centros/detalle.astro apps/web/src/styles/global.css` — **PASS**, one required bounded check-only run returned `[]`. |
| Diff checks | `git diff --check` and `git diff --cached --check` — **PASS**, both exited 0; only existing line-ending conversion warnings were emitted. |
| Candidate integrity | **PASS.** SHA-256: `CentroDetalle.jsx` `7E320D3079FA5E93E16B341946098CBFCC187D69A8B5AF2A6350E1A4939CB088`; `detalle.astro` `BD6539BCE1FEDBB9D28D229FE3D89BA3618D30C11C620B1C2D541D122C013303`; `global.css` `CEBDFBEA6AEFFA5690EC5B24E550305CB1955833459FC3E0EE46BCC6D5144F63`; detail harness `0931E0D9BF1EFC2FE883062288426731345A84892C95B1EAFCAE71A4F6AB571C`. Dependency hashes remained unchanged: root `package.json` `1329535AC783C373B0240D900647D06AEB605483AC25EEE38FFF351C37EE2E4B`; web `package.json` `1670DD8248E48E7E771155690CCA95170E797B7BEA0C39FD7BE6F1031105774A`; `pnpm-lock.yaml` `2665172C2E0EAFFA531BAC317175A646635AC747240D9429430C71F35ED90E73`. |
| Cleanup/process evidence | **PASS.** Each harness run executed its `finally` cleanup for Edge, Corepack/Astro, the temporary browser profile, and the controlled API server. Final inspection reported `PORT_3001=CLOSED`, `PORT_3101=CLOSED`, `PORT_4321=CLOSED`, `PORT_9222=CLOSED`, and `MATCHING_PROCESS_COUNT=0` after excluding the inspection process itself. |
| Rollback boundary | Revert `apps/web/src/components/CentroDetalle.jsx`, `apps/web/src/pages/centros/detalle.astro`, only the Work Unit 3 detail-specific additions in `apps/web/src/styles/global.css`, and `detail-runtime-harness.mjs`; revert the Work Unit 3 checkbox/status/progress records separately. This preserves every Work Unit 1–2 source and evidence change. |

The maintainer-approved `exception-ok` / one-PR `size:exception` and 8000-line review budget governed this slice. This executor preserved the existing uncommitted Work Unit 1–2 candidate and performed no commit, branch, push, or PR operation.

## Work Unit 3 Verdict

Tasks 3.1, 3.2, and 3.3 pass in Standard mode. Work Unit 3 is complete at 8 of 10 tasks. Phase 4 implementation acceptance remains unchecked and the overall change remains unverified, unreleasable, and unarchived.

## Work Unit 3 Next Action

Return to the orchestrator. Run only Phase 4 implementation acceptance after separate authorization; do not infer final acceptance from this work-unit evidence.

## Work Unit 4 Implementation Acceptance (2026-08-16)

Phase 4 exercised the cumulative landing, Discovery, and Donor-Safe Detail candidate. It added only a repeatable acceptance harness and acceptance/status records; no production source, backend, dependency, package manifest, lockfile, Git history, branch, push, PR, runtime-authority, or receipt-review state changed in this work unit.

### Acceptance Harness Correction History

The first acceptance-harness drafts failed before valid candidate verdicts because the harness assumed two cards after browser-restored Cundinamarca state, used incomplete CDP keyboard event metadata, sampled `:focus-visible` after programmatic focus, compared reduced-motion durations by serialization rather than numeric value, and tested municipality Tab order while that dependent control was disabled. The harness was corrected to wait for a terminal Discovery state, deliberately enable the dependent municipality control, use native CDP keyboard activation, measure keyboard-origin focus, and compare duration values numerically. No application defect or production edit resulted from these harness-only failures.

### Work Unit 4 Evidence

| Evidence | Exact result |
|---|---|
| Existing Discovery runtime harness | `node openspec/changes/frontend-design-foundation/discovery-runtime-harness.mjs` — **PASS, exit 0**. All **16/16 behavioral assertions** plus the separate `currentReadApisOnly` contract guard passed; request states, keyboard order, retry, race protection, safe fields, and prohibited controls remained correct. |
| Existing Detail runtime harness | `node openspec/changes/frontend-design-foundation/detail-runtime-harness.mjs` — **PASS, exit 0**. All **18/18 assertions** passed across unavailable IDs, supported/optional fields, privacy before reveal, keyboard-safe reveal/hide focus management, current read-only paths, image fallback, and 320 px reflow. |
| Final implementation-acceptance harness | `node openspec/changes/frontend-design-foundation/acceptance-runtime-harness.mjs` — final corrected run **PASS, exit 0, 36/36 assertions**. It used a controlled live current-API HTTP server with the real Astro development runtime and headless Edge CDP. |
| Actual semantic contrast | **PASS.** Computed runtime ratios were body/surface **10.17:1**, muted/surface **6.94:1**, info/surface **6.52:1**, warning/surface **8.18:1**, disabled **11.66:1**, error/surface **4.93:1**, and focus/adjacent control **11.66:1**. Every measured text role met 4.5:1 and focus exceeded the 3:1 non-text threshold. |
| Keyboard, focus, and announcements | **PASS.** Keyboard Tab exposed the skip link, traversed department → enabled municipality, and produced a solid warm focus ring. Enter revealed contact, focus moved to the `contact-details` region, Space hid it, and focus returned to the collapsed toggle. Discovery and Detail exposed real polite live regions/status or alert semantics with `aria-busy` transitions. |
| Reduced motion | **PASS.** CDP emulation of `prefers-reduced-motion: reduce` computed `scroll-behavior: auto`, `1e-05s` animation/transition durations, one animation iteration, and retained textual “Cargando centros…” status. |
| Responsive and design behavior | **PASS.** Landing, Discovery, and Detail had 0 px document overflow at 320 px; minimum measured landing target was 44 px and Discovery controls were 48 px high. Discovery filters changed from one to two columns at 768 px; Detail facts changed to two columns at 768 px; landing and Detail used their intended two-column/sticky compositions at 1100 px. Semantic landmarks, one `h1`, dark continuity, explicit unverified text, and non-color cues remained present. |
| Live API fidelity and privacy | **PASS.** Runtime traffic used GET only and observed `/api/departamentos`, `/api/municipios`, `/api/centros`, and `/api/centros/centro-seguro`; the only additional request was the intentional failed image. Discovery exposed no contact or coordinates. Detail exposed neither before reveal, then revealed only contact name and phone, never coordinates. |
| Focused test command and exact result | `corepack pnpm --filter web build` — **PASS, exit 0**. Astro 5.18.2 transformed **41 client modules** and built **4 pages in 1.96s**. |
| Impeccable detector | `node D:/cursos/ayuda-coordinada/.impeccable/.opencode/skills/impeccable/scripts/detect.mjs --json apps/web/src/layouts/Base.astro apps/web/src/pages/index.astro apps/web/src/pages/centros/detalle.astro apps/web/src/components/CentrosList.jsx apps/web/src/components/CentroDetalle.jsx apps/web/src/styles/global.css` — **PASS**, one bounded check-only run returned `[]`. |
| Prohibited-capability guard | `git diff --name-only -- apps/api docker-compose.yml`; package/lockfile diff check; and `git grep` guards over donor surfaces — **PASS**: `BACKEND_DIFF_COUNT=0`, `DEPENDENCY_DIFF_COUNT=0`, `PROHIBITED_DONOR_CAPABILITY_MATCH_COUNT=0`, and `LIGHT_MODE_MATCH_COUNT=0`. No backend, account, verification action, moderation, needs, inventory, registration, authentication, or light-mode capability changed. |
| Dependency integrity | **PASS.** SHA-256 remained unchanged: root `package.json` `1329535AC783C373B0240D900647D06AEB605483AC25EEE38FFF351C37EE2E4B`; web `package.json` `1670DD8248E48E7E771155690CCA95170E797B7BEA0C39FD7BE6F1031105774A`; `pnpm-lock.yaml` `2665172C2E0EAFFA531BAC317175A646635AC747240D9429430C71F35ED90E73`. Final acceptance harness SHA-256: `D77FF304401F16E48C8858F741465BCD19070955171B7AA643F73B1F27008594`. |
| Diff checks | `git diff --check` and `git diff --cached --check` — **PASS**, both exited 0; only existing line-ending conversion warnings were emitted. |
| Cleanup/process evidence | **PASS.** Every harness `finally` block terminated Edge and Corepack/Astro, removed its temporary browser profile, and closed the controlled API. Final inspection reported `PORT_3001=CLOSED`, `PORT_3101=CLOSED`, `PORT_4321=CLOSED`, `PORT_9222=CLOSED`, and `MATCHING_PROCESS_COUNT=0`. |
| Rollback boundary | Revert only `openspec/changes/frontend-design-foundation/acceptance-runtime-harness.mjs` and the Phase 4 checkbox/status/evidence updates in `proposal.md`, `tasks.md`, `design.md`, and `apply-progress.md`. Work Units 1–3 production and evidence remain intact; Phase 4 has no production rollback. |

### Work Unit 4 Verdict

Tasks 4.1 and 4.2 pass in Standard mode. All 10 implementation tasks are complete under the maintainer-approved `exception-ok` / one-PR `size:exception` and 8000-line budget. This apply result is ready for independent `sdd-verify`; it is not a verify report, release approval, receipt approval, or archive action.

## Impeccable Donor Journey Intervention (Post-Phase-4, 2026-08-16)

This is post-Phase-4 intervention evidence. It preserves the historical Phase 4 36/36 run and its recorded `D77FF304401F16E48C8858F741465BCD19070955171B7AA643F73B1F27008594` hash unchanged. For the current harness file, the evidence below supersedes that older harness proof without rewriting the historical record.

| Evidence | Exact result |
|---|---|
| Current acceptance harness identity | `openspec/changes/frontend-design-foundation/acceptance-runtime-harness.mjs` SHA-256: `33B7478537016E9A4C97C2CC399DDBB799FC776A870B1FF30DFA252CD67C3D75`. |
| Current acceptance harness result | **PASS, 46/46 assertions.** Focused behavior covered branded `/centros`, URL filter restoration, detail return context, actionable Spanish retry, active route board/navigation, prohibited capability checks, and responsive/accessibility evidence. |
| Focused build | **PASS.** The build produced **5 static pages**. |
| Impeccable detector | **PASS.** One final detector pass returned `[]`. |
| Visual QA | **PASS.** Visual QA covered 320×740, 390×844, 768×1024, and 1100×900. One mobile sticky-header correction round was completed. |
| Cleanup and localhost | **PASS.** Intervention processes were cleaned up, localhost was restored, and the final localhost check returned HTTP 200. |
