# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is a donor in Colombia who wants to find a nearby collection center and understand how to help without navigating operational or administrative workflows.

## Product Purpose

Ayuda Coordinada connects donors with community-published collection centers. The donor journey succeeds when a person can narrow centers by supported geography, understand that listings are unverified, inspect safe details, and deliberately reveal contact information when they choose to continue.

## Positioning

The product organizes community-provided center information around Colombia's department and municipality hierarchy while keeping trust limitations explicit. It does not present community submissions as verified endorsements.

## Operating Context

- Donors may arrive on a narrow mobile viewport and need a quick, readable path to relevant centers.
- Center information comes from the current REST API and may contain absent optional fields.
- Connectivity and API requests can fail, so later discovery and detail units must provide distinct loading, empty, and recovery states.

## Capabilities and Constraints

- Current donor reads are departments, municipalities, center lists, and center detail.
- Municipality choices depend on the selected department.
- Initial location is approximate: municipality and department only.
- Every center is labeled unverified.
- Contact name and phone remain hidden until an explicit in-page reveal; this is presentation behavior, not access control.
- Coordinates are not displayed in the donor journey.
- The donor slice does not add search, distance, verification, inventory filters, registration, mutations, needs workflows, accounts, authentication, moderation, verification actions, or backend changes.
- Spanish is the product-interface language. Technical documentation remains English.

## Brand Commitments

- Product name: Ayuda Coordinada.
- Voice: calm, practical, community-oriented, and direct; never dramatize affected communities or imply safety guarantees the product cannot make.
- The approved visual direction is Kanagawa Dragon dark-only. No light-mode alternative is in scope.

## Evidence on Hand

- Approved Google Stitch project: `2550706481124982331`.
- Approved Kanagawa Dragon design-system asset: `4727539271793768048`.
- Canonical mobile and Desktop/Wide landing, discovery, and safe-detail lineage is recorded in `design/frontend-design-foundation/stitch-evidence-manifest.md`.
- The current API and source code are the only capability evidence. Testimonials, verification claims, precise-location promises, usage metrics, and unsupported backend features must not be fabricated.

## Product Principles

1. Make the useful next action obvious without overstating trust.
2. Show only data and capabilities supported by the current API.
3. Keep privacy limitations explicit and contact reveal deliberate.
4. Design mobile-first, then enhance the same journey at wider viewports.
5. Treat community members with dignity rather than using need as spectacle.

## Accessibility & Inclusion

Target WCAG 2.2 AA. The donor journey requires semantic landmarks, keyboard operation, visible focus, 44px minimum targets, non-color status cues, reduced-motion support, readable Spanish copy, and reflow without horizontal page scrolling from 320px upward.
