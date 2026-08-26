# Follow-up Roadmap: Public Resource Modules

**Decision:** Keep `feature/frontend-needs` as the only active frontend branch. The completed design-foundation history is
already included in it, so retire `feature/frontend-design-foundation` instead of maintaining two active branches. When
delivery is approved, merge or open a PR toward `master`.

This is a follow-up planning note. It does not rewrite or replace the historical OpenSpec evidence in `proposal.md`,
`design.md`, `tasks.md`, `apply-progress.md`, or `verify-report.md`.

## Outcome

The frontend now has a public, read-only resource discovery slice for centers, needs, and supplies. The next safe move is
to validate the live API and data before adding identity, authorization, or mutation-oriented UI behavior.

**Next action:** run the live API smoke and data-validation pass first.

## Completed Public Read Slice

| Surface | Route | Current behavior |
|---|---|---|
| Centers | `/centros` | Public center discovery with supported geographic filters |
| Center detail | `/centros/detalle` | Read-only donor detail with explicit contact reveal |
| Needs | `/necesidades` | Public needs list with department, state, and center filters |
| Supplies | `/insumos` | Public supplies list selected by center and grouped by category |

The resource modules use GET-backed reads and stay within the fields and filters already supported by the API. They do
not establish authentication, verification, moderation, or anonymous write access.

## API Boundaries

| Boundary | Current contract | Follow-up rule |
|---|---|---|
| Public reads | `GET /api/departamentos`, `GET /api/municipios?departamento=`, `GET /api/centros`, `GET /api/centros/:id`, `GET /api/necesidades`, `GET /api/insumos?centro_id=` | Validate live responses and data quality before expanding the UI |
| Existing mutations | `POST /api/centros`, `POST /api/necesidades`, `POST /api/insumos`, `PATCH /api/necesidades/:id` | Do not expose these anonymously; server-side authentication and permissions come first |
| Capability boundary | No new endpoint is introduced by this note | Keep implementation aligned with the current API until an explicit API change is approved |

## Ordered Next Steps

### 1. Live API Smoke and Data Validation

- Exercise each public read route against the running API with representative center, need, and supply data.
- Verify filters, empty results, API failures, response shapes, and route-to-API mapping for the completed modules.
- Confirm that public copy continues to distinguish published information from verified information.

**Acceptance checkpoint:** every completed read surface has a reproducible smoke result, expected empty/error behavior,
and no request or rendered field outside the current API contract.

### 2. Authentication and Permissions

- Define authenticated identity and role/ownership rules for centers, needs, supplies, and need status changes.
- Enforce authorization at the API boundary; frontend guards are not a substitute for server enforcement.
- Keep anonymous access limited to the verified public read slice.

**Acceptance checkpoint:** anonymous mutation attempts are rejected, authorized actions are scoped to the approved policy,
and validation/error responses are visible without exposing protected data.

### 3. Expose Publication and Status Flows

- After the authorization checkpoint passes, connect the relevant forms and actions to the existing POST routes.
- Connect need status changes to `PATCH /api/necesidades/:id` only for authorized actors.
- Add success, validation, failure, and recovery states without weakening the read-only public experience.

**Acceptance checkpoint:** each exposed write has an authorized end-to-end path, server-side validation, explicit failure
recovery, and a runtime proof that anonymous users cannot perform it.

### 4. Notifications Later

- Design notification triggers only after authenticated publication and status flows are stable.
- Define delivery, retry, and failure behavior before implementing notification UI or infrastructure.

**Acceptance checkpoint:** notification triggers are tied to authorized domain events, have defined failure handling, and do
not become a hidden dependency of public reads.

## Out of Scope

- Anonymous POST or PATCH actions before authentication and permissions.
- New API endpoints, backend migrations, or changes to the current API contract in this planning note.
- Notifications before the authenticated write/status flow is stable.
- Rewriting historical OpenSpec evidence or changing `PRODUCT.md`, `DESIGN.md`, or the design-foundation acceptance record.
- Verification, moderation, unsupported search or distance features, and a light-mode redesign.

## Branching and Delivery Recommendation

The verified branch fact is that `feature/frontend-needs` is the current implementation branch at `b27ef02` and is
descended from `feature/frontend-design-foundation`; the design-foundation history is already an ancestor of the current
work.

Keep the resource-module implementation and its follow-up work on `feature/frontend-needs`. Do not create new work on
`feature/frontend-design-foundation`; delete that retired local and remote branch after confirming the current branch is
published. When the implementation is approved for delivery, merge or open a PR from `feature/frontend-needs` toward
`master`.
