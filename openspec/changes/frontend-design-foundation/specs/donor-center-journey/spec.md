# Donor Center Journey Specification

## Purpose

Define a mobile-first, read-only donor journey without implying verification or backend privacy enforcement.

## Requirements

### Requirement: Donor Landing and Discovery

The system MUST provide a donor landing. Discovery MUST use the current department/municipality hierarchy; municipalities MUST depend on the department.

#### Scenario: Filter by supported geography

- GIVEN departments are available
- WHEN a donor selects a department and municipality
- THEN matching centers MUST be presented
- AND search, distance, verification, and inventory filters MUST NOT be offered

#### Scenario: Change department

- GIVEN a municipality is selected
- WHEN the department changes
- THEN the municipality MUST reset to valid choices for that department

### Requirement: Discovery States

The system MUST distinguish loading, empty, and error states with actionable text and programmatic status. Failures MUST NOT present stale results as successful.

#### Scenario: Present a request state

- GIVEN discovery is loading, returns no matches, or fails
- WHEN the results region updates
- THEN it MUST expose loading status, empty geography with supported alternatives, or failure with retry
- AND meaning MUST NOT rely on animation alone

### Requirement: Donor-Safe Detail

Every center representation MUST say **unverified** and MUST NOT imply endorsement, moderation, verification, or fraud prevention. Initial location MUST be department/municipality. Contact name and phone MUST remain hidden until explicit reveal.

#### Scenario: Inspect before reveal

- GIVEN a donor opens an existing center
- WHEN detail loads
- THEN supported center data and the unverified label MUST appear
- AND contact name, phone, latitude, and longitude MUST NOT appear

#### Scenario: Reveal contact

- GIVEN contact data exists
- WHEN the donor activates the labeled reveal control
- THEN contact name and phone MUST appear without implying access control

#### Scenario: Detail unavailable

- GIVEN the identifier is missing, unknown, or its request fails
- WHEN detail cannot load
- THEN an error MUST explain the condition and provide a route to discovery

### Requirement: Responsive and Accessible Interaction

The journey MUST be mobile-first and preserve behavior at wider viewports. Controls MUST support touch, keyboard, valid semantics, logical focus order, and visible, meaningful focus. Meaning MUST NOT depend on color. Reduced-motion preferences MUST suppress non-essential motion.

#### Scenario: Use a narrow viewport

- GIVEN a narrow mobile viewport
- WHEN filters, results, detail, and reveal are used
- THEN content MUST avoid horizontal page scrolling and actions MUST remain readable and operable

#### Scenario: Use keyboard and accessibility preferences

- GIVEN pointer input is unavailable or reduced motion is requested
- WHEN the donor traverses or changes interactive states
- THEN every action MUST be reachable, named, visibly focused, and keyboard-operable
- AND state MUST use semantic or textual cues with non-essential motion suppressed

### Requirement: Current API and Scope Boundary

The journey MUST use current reads for departments, municipalities, center lists, and center detail. It MUST tolerate absent optional fields. It MUST NOT require backend changes or provide registration, mutations, needs, authentication, moderation, verification actions, or unsupported filters.

#### Scenario: Inspect the delivered donor slice

- GIVEN contract-compatible current API responses
- WHEN routes, controls, requests, and states are inspected
- THEN the journey MUST remain usable without invented data or new fields
- AND no create, update, delete, excluded workflow, or backend-change path MUST exist

### Requirement: Google Stitch Design-Readiness Gate

Implementation MUST NOT begin without approved Google Stitch project, design-system, and screen evidence recorded under `design/`. Evidence MUST cover landing, Centers, and safe detail across canonical mobile and Desktop/Wide compositions, including mobile loading, empty, API-error, hidden-contact, and revealed-contact states. It MUST identify stable Stitch project, design-system asset, and screen IDs; record prompts, decisions, and review captures/exports where available; fix Kanagawa Dragon dark mode with no light-mode alternative; represent approved current-API fields/scope and privacy/trust constraints; and record existing measured contrast for text, surface, action, focus, error, disabled, and status roles. IDs MUST NOT be invented before resources exist.

Stitch evidence MUST NOT be described as repository-native editable source, offline reproducibility, deterministic local export, CLI lint/analyze parity, runtime behavior, privacy enforcement, or accessibility proof. Explicit human approval of the complete canonical design set MUST be the final design-readiness decision.

#### Scenario: Review design readiness

- GIVEN design evidence is submitted for approval
- WHEN readiness is reviewed
- THEN stable Stitch resource lineage and canonical mobile plus Desktop/Wide coverage MUST have evidence
- AND required mobile request/contact states, fixed dark direction, current-API scope, privacy/trust constraints, and measured contrast MUST be recorded
- AND implementation MUST remain blocked while any required design artifact, measurement, state, or final explicit human approval is missing
- AND runtime verification MUST NOT be required before implementation can begin

### Requirement: Implementation-Acceptance Gate

After implementation exists, acceptance MUST verify contrast against actual semantic uses, actual keyboard/focus behavior, real `aria-live` and focus management, reduced-motion behavior, 320 px reflow and tablet transitions, live API fidelity, and privacy enforcement for contact reveal. These checks MUST NOT be waived or marked complete from design intent or Stitch screenshots. The implementation MUST NOT be considered verified or releasable while any acceptance check is incomplete.

#### Scenario: Review implemented behavior

- GIVEN the design-readiness gate has passed and the donor journey has been implemented
- WHEN implementation acceptance is reviewed
- THEN actual semantic contrast, keyboard/focus, announcements and focus management, reduced motion, narrow/tablet responsive behavior, live API fidelity, and contact-reveal privacy enforcement MUST be verified against the running implementation
- AND Stitch screenshots MUST remain structural/visual evidence only
- AND release or acceptance MUST remain blocked while any runtime check is missing or failing
