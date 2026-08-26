---
name: Ayuda Coordinada
description: A calm community noticeboard for finding unverified collection centers.
colors:
  canvas: "#0d0c0c"
  surface: "#1D1C19"
  elevated: "#282727"
  body: "#c5c9c5"
  muted: "#a6a69c"
  primary: "#87a987"
  primary-hover: "#8a9a7b"
  focus-warning: "#c4b28a"
  error: "#c4746e"
  info: "#8ba4b0"
  control: "#7a8382"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Arial Narrow, sans-serif"
    fontSize: "clamp(2.5rem, 8vw, 5.75rem)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.01em"
rounded:
  sm: "4px"
  md: "8px"
  full: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.canvas}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    height: "48px"
  input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
    height: "48px"
---

# Design System: Ayuda Coordinada

## Overview

**Creative North Star: "The Community Route Board"**

The approved world translates a community noticeboard and a mapped route into a quiet dark interface. Location labels form the information spine, and one warm line connects the donor's thesis, geography controls, results, and safe detail. The system is practical rather than institutional and never uses affected communities as visual spectacle.

The mobile landing is a clear vertical journey; wider layouts add asymmetric breathing room without changing reading order. The distinctive risk is the restrained topographic field behind the opening: it gives the product a place-based identity while staying subordinate to copy and controls.

**Key Characteristics:**
- Kanagawa Dragon dark-only surfaces with measured semantic contrast.
- Humanist body text and a restrained display voice for the landing thesis.
- Location-led structure, warm route rules, and quiet tonal layering.
- Explicit trust language and action labels instead of decorative status color.

## Colors

The palette uses green for constructive action, warm gold for focus and caution, cool blue for information, and tinted charcoal rather than neutral black-gray UI.

**The Dark Continuity Rule.** Canvas, navigation, content, and footer remain in one dark world; no light panel or alternate theme interrupts the journey.

**The Status Has Words Rule.** Warning, error, information, success, and disabled states always pair color with text, icon, shape, or native state.

## Typography

**Display Font:** Bricolage Grotesque with narrow sans-serif fallbacks. Use only for the landing thesis and major section headings.

**Body and Label Font:** Atkinson Hyperlegible Next with Segoe UI and sans-serif fallbacks. Use for controls, navigation, body copy, metadata, and status text.

Font names express the approved Stitch direction; the implementation must not add a remote or packaged font dependency until asset and licensing delivery is explicitly approved.

**The Thesis Gets the Voice Rule.** Expressive display typography is rare; operational content stays highly legible.

## Layout

- Start at 320px with 16px gutters, one column, stacked controls, and no horizontal page scroll.
- At 768px, widen gutters, place supported geography controls in a row, and allow two-column result layouts in the later discovery unit.
- At 1100px, use a bounded 1200px canvas and asymmetric landing composition while preserving DOM and focus order.
- Body copy stays near 65–72 characters per line. Sections use more space above headings than below them.
- The persistent shell provides a skip link, header/navigation landmarks, one main landmark, and a footer.

## Elevation & Depth

Depth is tonal and structural: canvas, surface, and elevated surface layers are separated by measured borders. Shadows are reserved for genuinely floating UI; cards and sections remain flat at rest. The topographic field is atmosphere, not glass or glow.

## Shapes

Controls and surfaces use approachable 8px corners. Small status labels may use 4px corners; pills are reserved for compact categorical states. Control boundaries use the approved control color and never disappear into the surface.

## Components

### Buttons and Links
- Primary actions use green on the canvas color, a 48px default height, and direct Spanish verbs.
- Secondary actions use a visible border or underline rather than a second filled accent.
- Every interactive element has a 44px minimum target and a 2px warm focus ring with 2px offset.

### Inputs and Fields
- Inputs use the canvas fill, control border, body text, and 48px height.
- Focus changes both outline and border. Disabled fields retain readable text and native `disabled` semantics.

### Cards and Status
- Cards use surface color, subtle control-derived borders, 8px corners, and no decorative shadow.
- Unverified status always includes explicit text and a warning symbol; it never implies verification or endorsement.

### Navigation
- The desktop shell keeps donor navigation concise. Mobile navigation exposes the same destinations with 44px targets and no hidden unsupported workflow.

## Do's and Don'ts

### Do:
- **Do** preserve Spanish product copy and current API terminology.
- **Do** show approximate municipality/department before any deliberate contact reveal.
- **Do** use the route-line and topographic field as restrained, product-specific structure.
- **Do** suppress non-essential motion under `prefers-reduced-motion`.

### Don't:
- **Don't** add light mode, generic dashboard styling, decorative gradients, glass panels, or neon glow.
- **Don't** invent verification, moderation, precise-location, account, donation-history, search, distance, or inventory capabilities.
- **Don't** expose contact information or coordinates before the explicit reveal behavior delivered by the safe-detail unit.
- **Don't** use emoji or unsupported icon fonts as the product's icon system.
