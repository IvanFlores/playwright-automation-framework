# Guide Prompt 2 — TC Lifecycle: Automate (run 2 of 2\)

**Purpose:** take a Ready test case from its M4 handoff block to a passing, verified Playwright test through the full TC lifecycle (Arrange → Act → Assert → Run), with review gates, and generate the evidence for the exercise. CI is out of scope.

**Input:** the TC file and evidence folder produced by [Guide Prompt 1 — Specify](http://tc-lifecycle-run1-specify-guide-prompt.md).

## How to use

1. Run Guide Prompt 1 first; the target TC must be Ready and have its handoff block.  
2. Copy the prompt below and replace every `<placeholder>`.  
3. Run it with your AI agent. It stops at every gate; answer each one before it continues:

| Gate | When | You decide |
| :---- | :---- | :---- |
| A | after Specify | TC not Ready → fix the TBDs first |
| B | after Arrange | files, fixtures and data strategy (reuse vs new) |
| L | before Page Object code | every NEEDED locator |
| C | before commit | diff and commit messages |
| Blocker | any stage | new automation decision when a hard limit blocks the objective |

4. Attach the generated evidence: `run2-automate.md`, `raw/` and `playwright-report/`.

| Placeholder | Example |
| :---- | :---- |
| `<site>` | `demoqa` |
| `<BASE_URL env var>` | `BASE_URL` |
| `<feature>` | `book-store-crud` |
| `<TC{N}, …>` | `TC01` |
| `<REQ-ID>` | `REQ-BS-REG` |
| `<chromium | …>` / `<browser>` | `chromium` |
| `<suite>` | `smoke` |
| `<tc-or-feature>` | `tc01-register` |

---

## Prompt

````markdown
You are a Lead QA Automation Architect. This is run 2 of 2 of the TC automation workflow:
take the target TC(s) from their handoff block to passing, verified Playwright tests, and
report how the workflow and each skill performed. CI is out of scope.

## Context
- Read CLAUDE.md first; load `framework-reference`. Site: `<site>`. Base URL from `<BASE_URL env var>`.
- TC file: `docs/test-cases/<site>/<feature>-test-cases.md`
- Target TC(s): `<TC{N}, …>` — the M4 handoff block (run 1) is the contract.
- Requirement: `<REQ-ID>` (ACs as defined in the TC).
- Browsers: `<chromium | …>` — tests must not run in other projects.
- Specs: `tests/ui/<suite>/sites/<site>/<feature>/TC{N}-<name>.spec.ts`, with `<feature>`
  and `<name>` decided by `spec-organisation-standard`.

## Shared constraints (identical in run 1 and run 2)
1. The TC objective decides between valid options; skills define how to implement them.
   Report any conflict between skills, this prompt or CLAUDE.md; never resolve it silently.
2. Scope is the target TC(s) only. Do not add, renumber, edit or automate any other TC.
3. Never invent an oracle. Unknown values → `TBD: <question>`. The live site may be observed
   read-only (browser, page source, public GET endpoints); confirmed values are marked
   `observed <date>`. Never create accounts or submit forms while observing.
4. Hard limits: never solve, bypass, stub or disable a CAPTCHA or other bot protection.
   If the TC objective cannot be met within them, stop and ask.
5. Anything assumed is labelled `[ASSUMPTION]` and listed as an open question.

## Reuse before creating
- Inventory the existing Page Objects, API controllers/endpoints/models, fixtures and data
  factories the TC can use, and list them at Gate B (reuse vs new).
- Never duplicate code: extend an existing method and adapt all of its callers instead of
  adding a parallel one; record every signature change in the changelog.
- Remove code that becomes unused during the run.

## Stage → skill map
| Stage | Skill / mode | Exit criterion |
|---|---|---|
| 0 Baseline | `npm run typecheck`; run the existing specs of the site | baseline recorded; pre-existing failures noted, not fixed |
| 1 Specify | `spec-requirements-standard` M0 (+ M4 if the handoff is missing) | TC Ready (≥ 90, no TBD), handoff present |
| 2 Arrange | `spec-data-standard` M0–M3; `api-setup-teardown-standard` Add mode | data strategy per item; every created resource deleted after `use()` |
| 3a Locators | `ui-locator-wait-standard` M0 (read-only) + live DOM observation | locator inventory confirmed at Gate L |
| 3b Act | `ui-pom-standard`; `ui-locator-wait-standard` M1–M5 | POs, getters, actions with the confirmed locators |
| 4 Assert | `spec-quality-lifecycle-standard` Create; `spec-organisation-standard`; `spec-code-standard`; `spec-data-standard` M4 | 0 violations |
| 5 Run | `spec-data-standard` M5; `ui-locator-wait-standard` M6 | HERMETIC · DETERMINISTIC |
| 6 Docs & Git | `automation-architect` Mode 5; `git-workflow-docs-standard` | docs synced; commits prepared |
May be driven through `spec-quality-lifecycle-standard` Lifecycle mode; every stage is
still reported separately.

## Gates — stop and wait for me
- Gate A (after Stage 1): TC not Ready → list its TBDs and stop.
- Gate B (after Stage 2): files to create/modify (one line each, reuse vs new), fixture
  names and scope, data strategy per item, and any conflict between the handoff and the skills.
- Gate L (after Stage 3a, before any Page Object code): locator inventory, one row per UI
  element the handoff steps touch or assert:
  `Step | Page | Element | Existing getter (reuse) or NEEDED | Proposed locator |
  Hierarchy level | Evidence (observed <date>) | Unique? (match count) | Wait / terminal state`.
  NEEDED first; CSS/XPath with its `// locator:` reason; unobservable elements marked `TBD`.
  Implement only after I confirm or replace each NEEDED locator.
- Gate C (before commit): diff summary + Conventional Commit message(s).
- Blocker stop (any stage): if the first run shows that a hard limit blocks the
  objective's critical step, stop, classify it, and propose a new automation decision
  (e.g. Partial) — do not iterate around the limit.

## Run rules
- Each stage starts by quoting the concrete output it consumes from the previous stage.
- Assert only the oracles defined in the handoff; automate only the steps it marks
  automatable. Manual steps appear as a test annotation.
- Locators: only those confirmed at Gate L; a new or changed locator needs a new Gate L stop.
- Traceability: REQ/AC → TC{N} → spec file name, describe block and test title.
- API: any 2xx is success (checked by the API client). If the test body performs a UI
  login, teardown regenerates the API token before cleanup calls.
- Unique data: generated values stay unique under `--repeat-each` and parallel workers;
  a collision is a data bug, not flakiness.
- On failure: classify first (product bug · test bug · environment · data collision ·
  hard-limit blocker). Never fix by loosening assertions, `waitForTimeout`, global timeout
  increases or retries. Max 3 fix iterations per TC, then stop and report.
- Do not touch unrelated files or pre-existing failing tests; commit only this workflow's files.
- Edit Markdown with an edit tool, not shell heredocs.
- Commands: `npm run typecheck` ·
  `npx playwright test <spec paths> --project=<browser> --workers=1 --retries=0` ·
  stability: `npx playwright test <spec paths> --project=<browser> --repeat-each=5 --workers=4 --retries=0`
  (or what M5/M6 prescribe) · regression: the site's existing specs.

## Final deliverable
Use the evidence folder created by run 1: `docs/course/evidence/<yyyy-mm-dd>-<tc-or-feature>/`.

- `raw/` — raw outputs, copied verbatim, never retyped:
  - `raw/run-baseline.txt` — Stage 0 typecheck + existing specs
  - `raw/skill-<skill>-<mode>.txt` — each skill's report/violation output (one file per skill run)
  - `raw/run-first.txt` — first single run (including a failure, if any)
  - `raw/run-final.txt` — final single run on `<browser>`
  - `raw/run-stability.txt` — `--repeat-each=5 --workers=4` run
  - `raw/run-regression.txt` — the site's existing specs after the change
  - `raw/teardown-proof.txt` — the identifiers created by the test (from test annotations)
    and, for each one, the read-only/API check proving it no longer exists
- `playwright-report/` — run the final command once more with `--reporter=html` on
  `<browser>`; record the report path (reports are not committed — the student attaches it)
- `run2-automate.md` with these sections, each pointing to its raw file:
  1. **Execution trace** — Stage | Skill + mode | Status (Executed/Skipped/Blocked/Stopped) |
     Input consumed | Key output/decision | Violations found → fixed → `raw/skill-*.txt`
  2. **Changelog** — Created / Modified (what + why, signature changes and adapted callers) /
     Added-then-removed; REQ → TC → spec mapping; list of files to commit
  3. **Locator inventory** — final Gate L table, with what I confirmed or replaced
  4. **Execution evidence** — commands, pass/fail counts, durations →
     `raw/run-*.txt`; HTML report path; teardown result → `raw/teardown-proof.txt`
  5. **Quality gate checklist** — each item with its evidence (command + result):
     tsc clean · no assertions in POs · aliases only · locator hierarchy, CSS/XPath
     justified · no `waitForTimeout` · created data deleted after every run ·
     parallel-safe · lint (or N/A)
  6. **Automation coverage** — steps automated vs manual, and why
  7. **Skill feedback** — per skill: triggered correctly? output in the expected format?
     ambiguous rules? conflicts? manual intervention? proposed skill change
  8. **Iteration log** — one row per gate decision or blocker:
     trigger → change in code/TC → change in the prompt/skill → why
  9. **Open questions** — numbered, including `[ASSUMPTION]` items, risks and follow-ups

Summarise the report in chat and list the files the student must attach
(`run1-specify.md`, `run2-automate.md`, `raw/`, `playwright-report/`).
````