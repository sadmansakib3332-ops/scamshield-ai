---
name: design-system-spector-digital-creative-agency
description: >
  Apply the Spector | Digital Creative Agency design system when building or updating UI.
  Use when creating components, choosing colors or typography,
  or reviewing designs for e-commerce interfaces.
---

# Spector | Digital Creative Agency — Design System Skill

## When to Use

- Building new UI components for Spector | Digital Creative Agency.
- Reviewing or updating existing component styles.
- Choosing colors, typography, or spacing for e-commerce pages.
- Checking designs against the extracted token set.

## Context

- **Product:** Spector | Digital Creative Agency — https://spector.framer.website/
- **Surface:** e-commerce
- **Audience:** Consumers and shoppers
- **Character:** Product-focused shopping experience with a rich, diverse color palette and 7 typefaces.

## Tokens

### Colors

| Token | Value | Role |
|-------|-------|------|
| color-1 | `#262A2D` | Text Primary |
| color-2 | `#0000EE` | Text Primary |
| color-3 | `#F94137` | Accent |
| color-4 | `#D9D9D9` | Text Light |
| color-5 | `#E8D9C8` | Text Light |
| color-6 | `#EDF0F3` | Text Light |
| color-7 | `#FFFFFF` | Text Light |

### Typography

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

### Spacing

**Base unit:** 4px

`space-1: 1px` · `space-2: 4px` · `space-3: 5px` · `space-4: 6px` · `space-5: 7px` · `space-6: 8px` · `space-7: 10px` · `space-8: 12px` · `space-9: 16px` · `space-10: 20px` · `space-11: 24px` · `space-12: 28px` · `space-13: 80px` · `space-14: 110px`

### Shapes

**Border radius:** `radius-sm: 6px` · `radius-md: 8px` · `radius-lg: 11px`

### Elevation

_None detected._

### Motion

- **duration-fast:** `all`
- **duration-fast:** `none`
- **duration-base:** `opacity 0.2s ease-in-out`

## Component Inventory

- **Buttons:** 8 detected
- **Links:** 47 detected
- **Inputs:** 13 detected
- **Navigation:** 1 elements
- **Lists:** 2 detected
- **Forms:** 1 detected
- **Images:** 108 detected

## Constraints

### Always

- Use tokens from the tables above — do not introduce new values.
- Include hover, focus-visible, and disabled states for interactive elements.
- Follow the 4px spacing grid.
- Meet WCAG 2.2 AA contrast minimums.

### Never

- Do not introduce colors outside the extracted palette.
- Do not use arbitrary spacing values — stick to the scale.
- Do not mix border-radius values. Pin to the detected set (6px, 8px, 11px).
- Do not stack more than one primary CTA per viewport.
- Do not use red for non-error UI — reserve it for destructive actions and warnings.
- Do not ship components without defining hover, focus-visible, and disabled states.

## Tone

Persuasive, benefit-driven, trustworthy. Active voice, urgency without pressure.

## Authoring Workflow

When creating or documenting a component for this system:

1. State intent — one sentence on purpose.
2. Map tokens — list every token the component uses.
3. Define anatomy — named parts with token assignments.
4. Specify states — default, hover, focus-visible, active, disabled, loading, error, empty.
5. Describe interactions — keyboard, pointer, touch, edge cases.
6. Add a11y criteria — testable pass/fail checks.
7. List anti-patterns — concrete misuse examples.
8. Close with the Definition of Done checklist.

## Output Structure

Component guidelines must contain, in order:

1. Overview (purpose, when to use, when not to use)
2. Tokens and foundations
3. Anatomy, variants, responsive behavior
4. States and interactions
5. Accessibility (ARIA, contrast, focus, screen reader)
6. Content guidelines (copy rules, tone)
7. Anti-patterns with reasoning

## Component Requirements

- Reference only tokens from the tables above.
- Define all states: default, hover, focus-visible, active, disabled, loading, error.
- Handle edge cases: empty, overflow, truncation, max content.
- Include keyboard navigation behavior.
- Document ARIA roles and labels.

## Definition of Done

- Default state renders (smoke test).
- All states visually verified.
- Zero hardcoded visual values — tokens only.
- Keyboard navigation works without pointer.
- No critical a11y violations.
- Tested at min and max breakpoint.
- At least one anti-pattern documented.
- Purpose, usage, and limitations documented.
