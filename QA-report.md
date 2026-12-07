# QA Report — clinical-intake-ui

- Repo: https://github.com/aditya-fend/clinical-intake-ui
- Reviewed commit: `dff1870` (`feat(animations): GSAP motion polish for console`)
- Fix commit: `482c1e4` (`fix(a11y): deterministic UTC audit timestamps + controlled intake inputs`)
- App: https://clinical-intake-ui.vercel.app · Docs: https://clinical-intake-ui.vercel.app/docs · Storybook: https://clinical-intake-storybook.vercel.app
- QA scope: functional flow, accessibility (WCAG 2.1 AA), responsive, motion, performance budgets, README/docs claim accuracy, production behavior.

## Gates (all run at `482c1e4`)

| Gate             | Command                          | Result                                                    |
| ---------------- | -------------------------------- | --------------------------------------------------------- |
| Lint             | `npm run lint`                   | 0 errors, 0 warnings                                      |
| Types            | `npm run typecheck`              | clean (`tsc --noEmit`)                                    |
| Format           | `npm run format:check`           | clean                                                     |
| Unit tests       | `npm test` (Vitest)              | 125/125 passed, 12 files                                  |
| Production build | `npm run build` (Next 15.5.29)   | green; `/` and `/docs` static, `/api/intake` dynamic      |
| Storybook build  | `npm run build-storybook`        | green (~12 s)                                             |
| E2E + axe        | `npx playwright test`            | 56/56 passed (chromium + mobile-chrome)                   |
| CI               | GitHub Actions run `47778101718` | green — `lint, types, tests, builds` + `Playwright + axe` |

Playwright suite covers: axe WCAG 2.1 AA scans on `/`, `/docs` and 10 key stories (0 serious/critical violations), skip link, consent modal (accept/decline, focus trap), intake submit + server-side validation errors, keyboard operability, 320 px reflow with no horizontal overflow.

## Findings

### 1. HIGH — React hydration mismatch (#418) in the audit log — FIXED

`AuditLogViewer` rendered `new Date(entry.timestamp).toLocaleString()`. The server serialized in UTC, the browser re-rendered in the visitor's timezone, so the markup differed and React reported a hydration error. The page also visibly flipped timestamps after hydration.

Evidence (production build, `TZ=America/New_York`):

- server HTML: `12/7/2026, 3:00:00 PM`
- hydrated DOM: `12/7/2026, 3:00:00 AM`
- console: `Minified React error #418`

Fix:

- `src/lib/format.ts` — `formatTimestamp()` renders a deterministic UTC string (`YYYY-MM-DD HH:MM:SS UTC`).
- `src/components/AuditLogViewer.tsx` uses it instead of `toLocaleString()`.
- Regression test added in `AuditLogViewer.test.tsx`.

Post-fix verification on the deployed site (`TZ=America/New_York`): server and browser render identical timestamps; no console or page errors.

### 2. MEDIUM — Uncontrolled-to-controlled input warning in `IntakeForm` — FIXED

Field values were passed as `undefined` until the first keystroke, then switched to a string, so React logged `A component is changing an uncontrolled input to be controlled`. Reproduced in the Vitest run (`IntakeForm.test.tsx`).

Fix: default `FieldSelect`/`FieldInput` values to `""`; regression test asserts no such warning while typing.

### 3. LOW — `ConsentModal` still formats times with `toLocaleString()` (not fixed)

`ConsentModal.tsx:375,384`. Client-only render path (modal starts closed, not server-rendered), so it cannot cause a hydration mismatch. Timestamps display in the browser's timezone. Left unchanged to keep the fix minimal.

### 4. LOW — Identity transform residue after entrance animations (not fixed)

After GSAP entrance completes, two live-region elements keep inline `transform: translate(0px, 0px)`. Visually inert. Entrance tweens already use `clearProps` where it matters (console sections, table rows); no user-visible effect observed.

### 5. README test count updated

`npm test # Vitest, 123 tests` → `125 tests` to match reality.

## Claims audit

- README states 123 tests, axe coverage, 320 px reflow, pagination (not virtualization) for large audit sets, synthetic data: verified consistent. The test-count line was the only stale figure and is now corrected.
- Console header carries the synthetic-data disclaimer (`Live Queue · synthetic data`).
- Reduced motion: with `prefers-reduced-motion: reduce`, GSAP entrances do not run and elements settle with no transform (`withMotion()` uses `gsap.matchMedia`). Verified in a real browser.
- Responsive: `/` and `/docs` at 320/390/768/1440 px — `scrollWidth <= innerWidth` at every width (no horizontal overflow).

## Verification limits

- Screenshots at 320/390/768/1440 px were captured for `/` and `/docs`; automated DOM checks (overflow, animation state, axe) replaced manual vision review in this pass.

## Verdict

**Ready for application use.** Both defects found in the flow were fixed, test-covered, pushed, and verified in production: CI green, 125/125 unit tests, 56/56 E2E+axe tests, no console errors, no serious/critical accessibility violations, responsive 320–1440 px, reduced motion respected, API returns the documented 400/422/201/405 statuses.
