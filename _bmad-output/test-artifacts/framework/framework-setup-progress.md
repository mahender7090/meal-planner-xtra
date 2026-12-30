---
stepsCompleted: ['step-01-preflight', 'step-02-select-framework', 'step-03-scaffold-framework', 'step-04-docs-and-scripts', 'step-05-validate-and-summary']
lastStep: 'step-05-validate-and-summary'
lastSaved: '2026-12-29'
---

# Framework Setup Progress: Meal Planner (mobile)

**Stack:** mobile (React Native CLI 0.89.1, bare). Backend and BFF are Node/Express with the Node test runner.
**Framework added:** Maestro 1.39.13 for device flows. Existing Jest (mobile-app) and Node test runner (backend, bff) kept as they were.
**Scope:** framework only, no CI. **Execution mode:** sequential.
**Date:** 2026-12-29

## Preflight
Stack detected `mobile` (test_stack_type was `auto`). `jest.config.js` present; no `.maestro/` or `maestro/` folder before this run. Maestro CLI found at `/opt/homebrew/bin/maestro`. No simulator or emulator was booted.

## Selection
Maestro, the TEA default for mobile. Unit and component layer stays Jest with React Native Testing Library, which already holds 21 tests.

## Scaffold
- `.maestro/config.yaml`, `.maestro/week-smoke.yaml` (tags P0, smoke), `.maestro/subflows/launch-clean.yaml`, `.maestro/subflows/open-add-sheet.yaml`, `.maestro/README.md`
- `.env.example` with `MAESTRO_APP_ID_IOS`, `MAESTRO_APP_ID_ANDROID`, `MAESTRO_DRIVER_STARTUP_TIMEOUT`
- `mobile-app/package.json` scripts: `test:unit`, `test:flows`, `test:flows:p0`, `maestro:studio`

## Not done, on purpose
- Write-time enforcement hook (`.claude/hooks/tea-enforce.cjs` and a `.claude/settings.json` change): not requested, skipped. Run `bmad-tea-test-review` after flows are added instead.
- `.nvmrc` for the app: the repo pins Node in `backend/.node-version` and `bff/.node-version` (24.22.0) and the app declares `engines.node >= 22.11.0`; no separate pin added.
- Pact and Playwright utilities: not relevant (no web UI, no Pact artifacts).
- CI pipeline: out of scope for this run.

## Validation
- All four YAML files parse (checked with Ruby). Maestro 1.39 has no syntax-check command.
- No flow was executed. No device was available. Selectors (`id: week-title`, `id: week-eyebrow`, labels `Add meal`, `Next week`, `Previous week`) come from `mobile-app/src` and the Jest tests.
