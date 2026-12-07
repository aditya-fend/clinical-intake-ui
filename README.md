# Accessible Clinical Intake Component Library

A governed clinical-intake UI for a fictional healthcare operations console: consent capture, escalation, review states, an audit trail, and a multi-step intake wizard. Built as ordinary React components with explicit state contracts, then proved at page level in a composed "Operations Console" story. Synthetic data only.

Live: [Storybook](https://clinical-intake-storybook.vercel.app) · [App](https://clinical-intake-ui.vercel.app) · [Docs](https://clinical-intake-ui.vercel.app/docs)

Next.js 15 (App Router) · React 19 · TypeScript · Storybook 8 (`@storybook/react-vite`) · Vitest · Playwright · axe-core.

## Run

```bash
npm install
npm run dev              # Next app: http://localhost:3000 (/, /docs)
npm run storybook        # Storybook: http://localhost:6006
npm test                 # Vitest, 120 tests
npm run build            # next build (typecheck included)
npm run build-storybook  # static Storybook in storybook-static/
npx playwright test      # E2E + axe, chromium and mobile-chrome
```

Playwright starts `next start` on :3105 and a static server for `storybook-static/` on :6006. Run `npm run build` and `npm run build-storybook` first.

## Architecture

- `src/tokens/design-tokens.json` — source tokens; `src/tokens/theme.css` — CSS variables for light/dark, each semantic pair contrast-checked (≥4.5:1 text, ≥3:1 large text and UI).
- `src/components/<Name>.tsx` — component; `<Name>.stories.tsx` — every state; `<Name>.test.tsx` — logic tests; barrel at `src/components/index.ts`.
- `src/app/docs/page.tsx` — component matrix: states, a11y criteria, tradeoffs, architectural decisions.
- `src/components/PageComposition.stories.tsx` — intake queue + audit log + toast + consent modal assembled into one screen.
- No animation library, no CSS framework, no virtualisation dependency; one token file and native platform behaviour carry the UI.

## Components and states

| Component | States / variants |
| --- | --- |
| `Button` | primary/secondary/ghost/destructive, sm/md/lg, loading, disabled, full width, focus-visible |
| `FieldInput` | default, filled, error, hint, required, disabled, readonly |
| `FieldSelect` | default, options, error, hint, required, disabled |
| `FieldCheckbox` | default, checked, indeterminate, error, required, disabled, readonly |
| `ConsentModal` | open, explicit consent required, loading, escalation, withdrawal flow, focus trap, aria-live status |
| `EscalationBanner` | priorities (critical/high/medium/low), CTA, dismissible by keyboard |
| `ReviewStateIndicator` | pending/in-review/approved/escalated/rejected, interactive, loading skeleton, count badge |
| `AuditLogViewer` | default, filtered, expanded row, loading, empty, error, pagination |
| `IntakeForm` | multi-step wizard, localStorage draft, per-field recovery, simulated server validation, submit states |
| `DataTable` | sortable, selectable, dense, loading/error/empty, pagination, narrow viewport |
| `Toast` | success/error/warning/info/default, queue, auto-dismiss with pause, actions, polite/assertive |
| `Skeleton`, `EmptyState` | loading shells that match final layout; empty/error placeholders |

## Accessibility gates

- Semantic HTML; labelled controls with `aria-describedby` error/hint wiring.
- Focus trap and focus return in consent modal; skip link; visible focus.
- `aria-live` for async status (loading, toasts, consent result).
- Dialogs require an explicit accept/decline action, so Escape is disabled there on purpose; the close button and focus trap remain.
- Responsive to 320px with no horizontal page scroll; wide tables scroll in a keyboard-focusable region.
- axe-core: zero serious/critical violations on `/`, `/docs`, and 10 stories at desktop and mobile viewports (Playwright, chromium engine).

## Decisions recorded

- Contrast is fixed at the token level, not per component, so new components inherit compliant pairs.
- Pivot rows use a real `<button aria-expanded>`; `aria-expanded` on a `<tr>` is invalid for a `table` role.
- `ReviewStateIndicator` uses `role="img"` for static badges and `role="button"` when clickable; aria-labels are valid in both.
- Pagination instead of virtualisation: correct for demo row counts, and a windowing layer can be added without changing the public API.
- Storybook runs on `@storybook/react-vite` because the Next 15 webpack builder crashes at build time.
- Server validation is simulated in-process; no network calls, no real patient data.

## Known gaps

- Storybook is deployed as a static build; no Chromatic visual regression service.
- DataTable/AuditLogViewer paginate rather than virtualise; very large result sets are out of scope.
- E2E covers chromium and mobile-chrome only (one engine, two viewports).
