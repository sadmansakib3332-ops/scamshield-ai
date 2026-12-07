# Spector | Digital Creative Agency

## Overview

**Product:** Spector | Digital Creative Agency
**URL:** https://spector.framer.website/
**Surface type:** e-commerce
**Audience:** Consumers and shoppers
**Brand character:** Product-focused shopping experience with a rich, diverse color palette and 7 typefaces.

### Design Principles

- Trust signals first — credibility reduces friction more than clever copy.
- Clear path to action — one primary CTA per view, never stacked.
- Speed over polish — perceived performance is part of the design system.

## Colors

| Token | Value | Role |
|-------|-------|------|
| color-1 | `#262A2D` | Text Primary |
| color-2 | `#0000EE` | Text Primary |
| color-3 | `#F94137` | Accent |
| color-4 | `#D9D9D9` | Text Light |
| color-5 | `#E8D9C8` | Text Light |
| color-6 | `#EDF0F3` | Text Light |
| color-7 | `#FFFFFF` | Text Light |

## Typography

**Font stack:** Plus Jakarta Sans Variable, Plus Jakarta Sans, Figtree, Fragment Mono, sans-serif, Inter, Times New Roman

| Level | Size | Usage |
|-------|------|-------|
| text-xs | 10px | Captions, metadata |
| text-sm | 12px | Labels, secondary text |
| text-base | 14px | Body text (default) |
| text-lg | 16px | Subheadings, emphasis |
| text-xl | 18px | Section headings |
| text-2xl | 22px | Section headings |
| text-3xl | 32px | Section headings |
| text-4xl | 40px | Section headings |
| text-9 | 64px | General use |
| text-10 | 105px | General use |
| text-11 | 107px | General use |

**Weight scale:** 400 · 500 · 600 · 700
**Line heights:** 52px · 26.4px · 14px · 19.6px · 12px · 38.4px · 90.9387px · 89.2376px · 90.6255px · 10px · 70.4px · 22.4px · 40px · 21.6px · 20.8px

## Spacing

**Base unit:** 4px

`space-1: 1px` · `space-2: 4px` · `space-3: 5px` · `space-4: 6px` · `space-5: 7px` · `space-6: 8px` · `space-7: 10px` · `space-8: 12px` · `space-9: 16px` · `space-10: 20px` · `space-11: 24px` · `space-12: 28px` · `space-13: 80px` · `space-14: 110px`

## Shapes

**Border radius:** `radius-sm: 6px` · `radius-md: 8px` · `radius-lg: 11px`

## Elevation

_None detected._

## Motion

- **duration-fast:** `all`
- **duration-fast:** `none`
- **duration-base:** `opacity 0.2s ease-in-out`

## Components

- **Buttons:** 8 detected
- **Links:** 47 detected
- **Inputs:** 13 detected
- **Navigation:** 1 elements
- **Lists:** 2 detected
- **Forms:** 1 detected
- **Images:** 108 detected

## Do's and Don'ts

### Do

- Reference tokens by name, not raw values — agents and developers should use `color.text.primary`, not `#171717`.
- Define all interactive states: default, hover, focus-visible, active, disabled.
- Use the spacing scale for all padding, margin, and gap values.
- Write content in sentence case. Reserve ALL CAPS for acronyms only.
- Test every component at the smallest and largest breakpoint before shipping.

### Don't

- Do not introduce colors outside the extracted palette.
- Do not use arbitrary spacing values — stick to the scale.
- Do not mix border-radius values. Pin to the detected set (6px, 8px, 11px).
- Do not stack more than one primary CTA per viewport.
- Do not use red for non-error UI — reserve it for destructive actions and warnings.
- Do not ship components without defining hover, focus-visible, and disabled states.

## Writing Tone

Persuasive, benefit-driven, trustworthy. Active voice, urgency without pressure.

## Authoring Workflow

When creating or updating a component guideline for this system, follow this sequence:

1. **State the intent** — one sentence on what the component does and why it exists.
2. **Map tokens** — list every color, spacing, typography, and radius token the component uses. No raw values.
3. **Define anatomy** — break the component into named parts (container, label, icon, etc.) with their token assignments.
4. **Specify states** — document every state: default, hover, focus-visible, active, disabled, loading, error, empty.
5. **Describe interactions** — keyboard, pointer, and touch behavior, including edge cases (long content, overflow, truncation).
6. **Add accessibility criteria** — write testable pass/fail checks (e.g. "focus ring must be visible at 3:1 contrast").
7. **List anti-patterns** — concrete examples of misuse with a brief explanation of why each is wrong.
8. **Close with a QA checklist** — a mechanical list of verifiable items (see Definition of Done below).

## Required Output Structure

Every component guideline produced from this system must contain these sections, in order:

1. Overview — purpose, when to use, when not to use.
2. Tokens and foundations — all referenced tokens from the tables above.
3. Anatomy and variants — named parts, variant matrix, responsive behavior.
4. States and interactions — full state table, keyboard/pointer/touch behavior.
5. Accessibility — ARIA attributes, contrast requirements, focus management, screen reader behavior.
6. Content guidelines — copy length, tone, capitalisation, placeholder text rules.
7. Anti-patterns — explicit examples of what not to build, with reasoning.

## Component Requirements

Every component built against this system must:

- Reference only tokens defined in the tables above — no hardcoded hex, px, or font values.
- Define all interactive states: default, hover, focus-visible, active, disabled, loading, error.
- Specify responsive behavior at the smallest and largest supported breakpoint.
- Handle edge cases: empty state, overflow / truncation, maximum content length.
- Include keyboard navigation (Tab, Enter, Escape, Arrow keys where applicable).
- Document ARIA roles, labels, and live-region behavior where relevant.
- Include known page component density: - **Buttons:** 8 detected
- **Links:** 47 detected
- **Inputs:** 13 detected
- **Navigation:** 1 elements
- **Lists:** 2 detected
- **Forms:** 1 detected
- **Images:** 108 detected

## Definition of Done

A component is not complete until every item below is checked:

- Renders correctly in its default state (smoke test).
- All states documented and visually verified (hover, focus, disabled, loading, error, empty).
- All visual values use design tokens — zero hardcoded values.
- Keyboard navigation works without a pointer.
- No critical accessibility violations (contrast, ARIA, focus order).
- Tested at smallest and largest breakpoint.
- Anti-patterns section lists at least one concrete misuse example.
- Documentation covers purpose, usage, props/API, and limitations.
