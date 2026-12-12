---
name: dikafarm-design-system
description: 'Use for ANY DikaFarm UI work: implementing, modifying, or reviewing design tokens, React components, layouts, or pages (public site or admin). Enforces the approved design system, token usage, component reuse, responsive behavior, and phase/scope limits.'
---

# DikaFarm Design System

Apply to every UI-related implementation, modification, and review task. Framework mechanics stay with the existing `tailwindcss-development` and `inertia-react-development` skills; this skill only adds DikaFarm rules.

## Before writing code

1. Read `docs/PROGRESS.md` (current phase) and confirm the task is inside the explicitly authorized scope.
2. Read the relevant docs: `docs/DESIGN_SYSTEM.md` (tokens), `docs/COMPONENTS.md` (inventory/specs), `docs/INTERACTIONS.md` (behavior), `docs/PAGE_INVENTORY.md` (page tasks).
3. Open the original references listed in `docs/ui/README.md` for the component or page (PDFs in `docs/ui/design-system/`, PNGs in `docs/ui/final-desain/`). View the rendered image; extracted PDF text is incomplete.
4. Check `resources/js/components/**` and `resources/css/` for something reusable before creating anything.

## Rules

- Use centralized design tokens from `resources/css/`. No arbitrary colors, spacing, font sizes, radii, or shadows (`bg-[#...]`, `p-[13px]` are violations).
- Reuse existing components; compose rather than duplicate. Add a new component only when a documented one does not fit, and only when it will be reused.
- Keep UI primitives (`components/ui`) free of business logic and mock data. Mock data lives outside components.
- Preserve approved visual and interaction patterns; do not redesign or add decorations absent from the designs.
- One responsive implementation per page: shared components, breakpoints per `docs/DESIGN_SYSTEM.md`. Never fork desktop/mobile copies.
- No premature abstractions, wrappers, or new dependencies without approval.
- Type props strictly and explicitly; keep them simple.
- Accessibility: visible text on badges, 44px minimum touch targets (buttons 48px), keyboard and focus behavior per `docs/INTERACTIONS.md`.

## When specs are missing or conflict

Specs are classified Verified / Estimated / Unspecified / Conflicting in the docs. For Unspecified or Conflicting items, stop and ask; report the conflict, do not pick silently. Estimated values may be used only if the docs mark them as accepted.

## Scope discipline

Do only what was explicitly authorized. One page per page task. Never advance to the next roadmap phase on your own. After an approved task, update `docs/PROGRESS.md`.
