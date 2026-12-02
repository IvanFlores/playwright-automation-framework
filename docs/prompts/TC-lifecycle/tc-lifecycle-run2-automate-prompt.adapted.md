# Adapted Prompt 2 — TC Lifecycle: Automate (TC10)

**Base prompt (unchanged copy):** [`original/tc-lifecycle-run2-automate-guide-prompt.md`](original/tc-lifecycle-run2-automate-guide-prompt.md)
**Run on:** 2026-12-02 · **Evidence:** [`docs/course/evidence/2026-12-02-tc10-add-comment/run2-automate.md`](../../course/evidence/2026-12-02-tc10-add-comment/run2-automate.md)

| # | Adaptation | Why |
|---|---|---|
| 1 | Placeholders filled for GAD / comments / TC10 / regression / chromium | Exercise target |
| 2 | Skill names mapped to this repo's skills (table below) | The base prompt names skills this repo does not have; constraint 1 says report it, not resolve it silently |
| 3 | Spec path `tests/ui/regression/comments/` instead of `tests/ui/<suite>/sites/<site>/<feature>/` | `spec-standards` R1 owns the path (single-site repo); the skill wins |
| 4 | "Read CLAUDE.md, load framework-reference" → README.md + USAGE.md + skill Project Context | No CLAUDE.md / framework-reference in the repo |
| 5 | Stage 6 = docs sync (README, TC file, skill Project Context) + `git-standards` Execute | `automation-architect` Mode 5 is the lifecycle scaffold mode here, not docs sync |
| 6 | Iteration after run (see run2 §8 #7): stability attempt stopped by a GAD crash is kept as evidence and the run is repeated once with the same command | An environment crash is not a test result; repeating with *the same* command avoids "iterating around" the limit |

| Base prompt skill | Repo skill used |
|---|---|
| `spec-requirements-standard` | `spec-requirements-standard` |
| `spec-data-standard` | `spec-data-standard` |
| `api-setup-teardown-standard` (Add) | `lifecycle-architect` (Add + Review) |
| `ui-locator-wait-standard` | `ui-locator-wait-standard` |
| `ui-pom-standard` | `pom-architect` |
| `spec-quality-lifecycle-standard` / `spec-code-standard` | `test-standards` |
| `spec-organisation-standard` | `spec-standards` |
| `git-workflow-docs-standard` | `git-standards` |

---

````markdown
You are a Lead QA Automation Architect. This is run 2 of 2 of the TC automation workflow:
take the target TC(s) from their handoff block to passing, verified Playwright tests, and
report how the workflow and each skill performed. CI is out of scope.

## Context
- Read README.md, USAGE.md and the Project Context of each skill first (no CLAUDE.md /
  framework-reference in this repo). Site: `gad`. Base URL from `BASE_URL` (`Env.baseUrl`).
- TC file: `docs/test-cases/gad/comments-test-cases.md`
- Target TC(s): `TC10` — the M4 handoff block (run 1) is the contract.
- Requirement: `GAD-COM-ADD` (ACs as defined in the TC).
- Browsers: `chromium` — evidence runs use `--project=chromium` only.
- Specs: `tests/ui/regression/comments/TC10-<name>.spec.ts`, `<name>` decided by `spec-standards`.

## Shared constraints (identical in run 1 and run 2)
1–5 as in run 1 (skills decide how; scope = TC10 only; never invent an oracle; no bot-protection
bypass; assumptions labelled).

## Reuse before creating
- Inventory existing Page Objects, API controllers/endpoints/models, fixtures and data factories;
  list them at Gate B (reuse vs new). Never duplicate code; record signature changes; remove code
  that becomes unused.

## Stage → skill map
| Stage | Skill / mode | Exit criterion |
|---|---|---|
| 0 Baseline | `npm run typecheck`; `npx playwright test tests/ui --project=chromium --retries=0` | baseline recorded |
| 1 Specify | `spec-requirements-standard` M0 (+ M4 if missing) | TC Ready, handoff present |
| 2 Arrange | `spec-data-standard` M0–M3; `lifecycle-architect` Add | data strategy per item; created data deleted after `use()` |
| 3a Locators | `ui-locator-wait-standard` M0 + live DOM observation | Gate L confirmed |
| 3b Act | `pom-architect`; `ui-locator-wait-standard` M1–M5 | POs, getters, actions |
| 4 Assert | `test-standards`; `spec-standards`; `spec-data-standard` M4 | 0 violations (or reported conflicts) |
| 5 Run | `spec-data-standard` M5; `ui-locator-wait-standard` M6 | HERMETIC · DETERMINISTIC |
| 6 Docs & Git | docs sync; `git-standards` Execute | docs synced; commits prepared |

## Gates — stop and wait for me
A (TC not Ready) · B (files, fixtures, data strategy, conflicts) · L (locator inventory, one row per
element; NEEDED first; implement only after confirmation) · C (diff + Conventional Commits) ·
Blocker stop (hard limit blocks the objective).

## Run rules
As in the base prompt, plus: an environment failure (server down, ECONNREFUSED) is classified,
kept as raw evidence, and the same command is repeated once after the environment is restored.

## Commands
`npm run typecheck` ·
`npx playwright test tests/ui/regression/comments/TC10-add-comment-through-ui.spec.ts --project=chromium --workers=1 --retries=0` ·
stability: same spec `--project=chromium --repeat-each=5 --workers=4 --retries=0` ·
regression: `npx playwright test tests/ui --project=chromium --retries=0` ·
orphans: `npm run data:orphans`

## Final deliverable
Evidence folder `docs/course/evidence/2026-12-02-tc10-add-comment/` — `raw/` files and
`run2-automate.md` sections 1–9 as in the base prompt; `playwright-report/` attached by the student.
````
