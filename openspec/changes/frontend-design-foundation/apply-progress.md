# Apply Progress: Frontend Design Foundation

## Current Slice

| Field | Value |
|---|---|
| Work unit | 1 / PR #1 |
| Delivery strategy | `auto-chain` |
| Chain strategy | `feature-branch-chain` |
| Intended base | Feature/tracker branch |
| Status | **Work Unit 1 complete after scoped repair** |

```yaml
next_recommended: Work Unit 2 / sdd-apply
```

## Task Progress

- [x] 1.1 Add pinned Impeccable v4.1.1 as repository-scoped guidance and create reviewed product/design context.
- [x] 1.2 Implement the governed shell, tokens, and landing foundation.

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

## Next Action

Return to the orchestrator. Work Unit 2 may begin from the PR #1 branch; Discovery, Detail, and implementation-acceptance tasks remain pending.
