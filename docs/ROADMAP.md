# Roadmap

Mandatory sequence. Never advance automatically; each phase (and each page) needs explicit approval. Status lives in `PROGRESS.md`.

| Phase | Name | Scope |
|---|---|---|
| 0 | Project Initialization | Inspect repo; establish persistent context (AGENTS/CLAUDE/docs/skill). |
| 1 | Design System Discovery | Analyze references; docs, component inventory, interaction specs, rules. |
| 2 | Design Tokens | Centralized tokens + global styling in `resources/css/`; font switch. No components. |
| 3 | Reusable Components | UI primitives, shared, public, admin components, in dependency order, in approved batches. No pages. |
| 4 | Component Playground | Dev-only page using the real components (variants, sizes, states, responsive). Not exposed in production. |
| 5 | Public Desktop Slicing | One public page per prompt/approval. |
| 6 | Public Mobile Slicing | Adapt each implemented public page to mobile design; reuse components/layouts. One page per approval. |
| 7 | Admin Desktop Slicing | One admin page per prompt/approval. |
| 8 | Admin Mobile Slicing | Adapt each implemented admin page; one page per approval. |
| 9 | Backend Discovery | Confirm business requirements, data models, authorization, workflows. |
| 10 | Backend Implementation & Integration | Implement approved backend and integrate with frontend. |

Open decisions to resolve before the phase that needs them: `ARCHITECTURE.md` § Decisions required.
