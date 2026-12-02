# Run 2 — Automate · TC10

- **Prompt:** [`docs/prompts/TC-lifecycle/tc-lifecycle-run2-automate-prompt.adapted.md`](../../../prompts/TC-lifecycle/tc-lifecycle-run2-automate-prompt.adapted.md)
- **Date:** 2026-12-02 · **Site:** GAD (`BASE_URL=http://localhost:3001`) · **Browser:** chromium
- **Input:** TC10 M4 handoff ([`comments-test-cases.md`](../../../test-cases/gad/comments-test-cases.md)) and [`run1-specify.md`](run1-specify.md)

## 1. Execution trace

| Stage | Skill + mode | Status | Input consumed | Key output / decision | Violations found → fixed → raw |
|---|---|---|---|---|---|
| 0 Baseline | `tsc`; site specs on chromium | Executed | Repo at `885a222` | tsc clean · **9/9 passed** | 0 → [`raw/run-baseline.txt`](raw/run-baseline.txt) |
| 1 Specify | `spec-requirements-standard` M0 | Executed | TC10 graded Ready in run 1 (100 %, 0 TBD), handoff present | Gate A not triggered | 0 → [`raw/spec-requirements-m0-after.txt`](raw/spec-requirements-m0-after.txt) |
| 2 Arrange | `spec-data-standard` M0 | Executed | Handoff `fixtures` / `data` blocks | Level 3 → 4 planned; **R15 conflict** (UI login + API token for one identity) and **R12** (UI-created comment has no teardown) | 2 → fixed by Gate B design → [`raw/skill-spec-data-standard-M0.txt`](raw/skill-spec-data-standard-M0.txt) |
| 2 Arrange | `lifecycle-architect` Add | Executed | `CommentController`, `workerUser`, `createdArticle` | Nothing new in `src/api/`; 2 new fixtures proposed | 0 → [`raw/skill-lifecycle-architect-Add.txt`](raw/skill-lifecycle-architect-Add.txt) |
| **Gate B** | — | **Stopped → answered** | File plan + 2 conflicts | Student: UI login with R15 justification · cleanup by listening to POST 201 | — |
| 2 Arrange (impl.) | `lifecycle-architect` Review | Executed | Gate B decisions | `signedInArticlePage`, `cleanComments`, `fullName()`, `commentsData` | 0 → [`raw/skill-lifecycle-architect-Review.txt`](raw/skill-lifecycle-architect-Review.txt) |
| 3a Locators | `ui-locator-wait-standard` M0 + live DOM | Executed | Handoff steps; signed-in DOM (student-approved read-only login) | Duplicated "Add Comment" (count 2); textarea without accessible name | 4 blockers → [`raw/skill-ui-locator-wait-standard-M0.txt`](raw/skill-ui-locator-wait-standard-M0.txt) |
| **Gate L** | — | **Stopped → answered** | 7-row inventory | Student: page "Add Comment" button; all other rows confirmed | — |
| 3b Act | `pom-architect` · `ui-locator-wait-standard` M1–M5 | Executed | Gate L table | 5 getters + 4 actions in `ArticlePage` | pom 0 · locator 1 WARNING (markup request) → [`raw/skill-pom-architect-Review.txt`](raw/skill-pom-architect-Review.txt), [`raw/skill-ui-locator-wait-standard-M1-M5.txt`](raw/skill-ui-locator-wait-standard-M1-M5.txt) |
| 4 Assert | `test-standards` · `spec-standards` · `spec-data-standard` M4 | Executed | Spec draft | R7 literal `201` → `commentsData.createdStatus` (auto-fixed); test-standards Rule 4 **conflict** with spec-data R1 (reported, kept) | 2 → 1 fixed, 1 conflict → [`raw/skill-test-standards-Review.txt`](raw/skill-test-standards-Review.txt), [`raw/skill-spec-standards-Review.txt`](raw/skill-spec-standards-Review.txt), [`raw/skill-spec-data-standard-M4.txt`](raw/skill-spec-data-standard-M4.txt) |
| 5 Run — first | — | Executed (failed) | Spec | Step 4: `article_id` `"251"` ≠ `251` → test bug (oracle type), fix 1/3 | [`raw/run-first.txt`](raw/run-first.txt) |
| 5 Run | `spec-data-standard` M5 · `ui-locator-wait-standard` M6 | Executed | Fixed spec | Final 1/1 · stability 5/5 (4 workers) · regression 10/10 · **HERMETIC · DETERMINISTIC** | [`raw/skill-spec-data-standard-M5.txt`](raw/skill-spec-data-standard-M5.txt), [`raw/skill-ui-locator-wait-standard-M6.txt`](raw/skill-ui-locator-wait-standard-M6.txt) |
| 5 Run — env. | — | Blocked twice → resumed | GAD crashed (EPERM renaming `db.json`) | Classified environment; same command repeated after restart | [`raw/run-stability-attempt-gad-crash.txt`](raw/run-stability-attempt-gad-crash.txt) |
| 6 Docs & Git | docs sync · `git-standards` Execute | Executed (commit after Gate C) | Changelog | README TC10 row, TC change log, skill Project Context | — |

## 2. Changelog

**Created**

| File | What / why |
|---|---|
| `tests/ui/regression/comments/TC10-add-comment-through-ui.spec.ts` | TC10 spec: 5 `test.step` blocks = 5 TC steps; annotates userId / articleId / commentId for the teardown proof |
| `docs/prompts/TC-lifecycle/original/*.md` | Unchanged guide prompts 1 and 2 |
| `docs/prompts/TC-lifecycle/tc-lifecycle-run{1-specify,2-automate}-prompt.adapted.md` | Adapted prompts |
| `docs/course/evidence/2026-12-02-tc10-add-comment/**` | This evidence (run1, run2, concept-check, `raw/`) |

**Modified**

| File | What / why | Signature change → callers |
|---|---|---|
| `docs/test-cases/gad/comments-test-cases.md` | TC10 section (M1 → M0 → Gate A → M4) + run-2 change log | — |
| `src/fixtures/index.ts` | `signedInArticlePage` (UI login as `workerUser`, opens the article) · `cleanComments` (records `POST /api/comments` 201 ids, deletes them after `use()`, before the article) | `Fixtures` type +2 members; no existing caller affected |
| `src/ui/pages/ArticlePage.ts` | Getters `alert`, `addCommentButton`, `newCommentHeading`, `commentInput`, `saveCommentButton`, private `newCommentPanel`; actions `openNewCommentPanel`, `typeComment`, `saveComment`, `reload` | additive |
| `src/data/users.data.ts` | `fullName(user)` next to `publicName` (signed-in author oracle) | additive |
| `src/data/comments.data.ts` | `commentsData` (`createdStatus`, `createdMessage`); `buildComment` reused for the body | additive |
| `src/api/models/comment.model.ts` | `Comment.article_id: number` → `number \| string` (GAD stores what the client sent; observed in run-first) | callers checked: `grep article_id` → only `comments.data.ts` (payload type, unchanged) and TC10 |
| `README.md` | TC10 row, `TC1–TC10`, `@mutates-data` note | — |
| `.claude/skills/spec-requirements-standard/SKILL.md` | Project Context: `comments-test-cases.md (TC9, TC10)` | — |

**Added then removed:** temporary `console.log('[probe] …')` in `cleanComments` (twice, to diagnose the teardown 404) — restored from backup; not in the diff.

**Traceability:** `GAD-COM-ADD` [DERIVED] · AC1 → TC10 steps 1–2 · AC2 → TC10 steps 3–5 → `tests/ui/regression/comments/TC10-add-comment-through-ui.spec.ts` → `describe('Comments')` → `'TC10: adds a comment to an article through the UI'` (steps `1.`–`5.`).

**Files to commit:** every file in the two tables above. Not committed: `playwright-report/`, `test-results/` (git-ignored; the student attaches the report).

## 3. Locator inventory (final Gate L table)

| Step | Page | Element | Existing getter or NEEDED | Locator | Hierarchy level | Evidence | Unique? | Wait / terminal state | Gate L |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Article | "Add Comment" (page) | NEEDED → `addCommentButton` | `locator('#containerCommentsQuickMenu').getByRole('button', { name: 'Add Comment' })` | role (tier 1, no test id on element), scoped by CSS id with `// locator:` | observed 2026-12-02: unscoped count **2** (menu + page), scoped **1** | 1 | `toBeEnabled()` (rendered disabled) | **Student chose the page button** over the menu one |
| 2 | Article | Panel heading | NEEDED → `newCommentHeading` | `getByRole('heading', { name: 'Add New Comment' })` | role | 0 while closed, 1 after click | 1 | `toBeVisible()` (not text: located by its own name, R1 it. 1) | Confirmed |
| 2–3 | Article | Comment field | NEEDED → `commentInput` | `locator('.add-new-panel').getByRole('textbox')` | role, scoped by CSS class with `// locator:` (label not associated → markup request) | `getByLabel('Comment:')` = 0; scoped = 1 | 1 | `toHaveValue('')` → `toHaveValue({commentBody})` | Confirmed |
| 4 | Article | Save | NEEDED → `saveCommentButton` | `locator('.add-new-panel').getByRole('button', { name: 'Save' })` | role, scoped | 1 | 1 | `waitForResponse(POST /api/comments)` started before click | Confirmed |
| 4 | Article | Alert | NEEDED → `alert` | `getByTestId('alert-popup')` | test id (tier 1, contract) | 1 (static) | 1 | `toHaveText('Comment was created')` | Confirmed |
| 1 | Article | Title | reuse `title` | `getByTestId('article-title')` | test id | 1 | 1 | `toHaveText({articleTitle})` | — |
| 5 | Article | Comment text / author | reuse `commentBody(id)` / `commentAuthor(id)` | card `.comment-container` filtered by `#gotoComment{id}` (TC9, ADR-005) | CSS tier 8 justified (R3 it. 3) | id built from the created comment | 1 per id | `toHaveText` after `reload()` | — |

## 4. Execution evidence

| Run | Command | Result | Duration | Raw |
|---|---|---|---|---|
| Baseline | `npm run typecheck` · `npx playwright test tests/ui --project=chromium --retries=0` | tsc ✅ · 9/9 passed | 8.7 s | [`raw/run-baseline.txt`](raw/run-baseline.txt) |
| First | `npx playwright test <TC10> --project=chromium --workers=1 --retries=0` | **1 failed** (step 4, `article_id` type) | 1.4 s | [`raw/run-first.txt`](raw/run-first.txt) |
| Final | same + typecheck | **1/1 passed** | 3.0 s | [`raw/run-final.txt`](raw/run-final.txt) |
| Stability (attempt) | `<TC10> --repeat-each=5 --workers=4 --retries=0 --trace=retain-on-failure` | 0/5 — GAD crashed (environment) | — | [`raw/run-stability-attempt-gad-crash.txt`](raw/run-stability-attempt-gad-crash.txt) |
| Stability | same command, after GAD restart | **5/5 passed · 0 flaky** | 11.6 s | [`raw/run-stability.txt`](raw/run-stability.txt) |
| Regression | `npx playwright test tests/ui --project=chromium --retries=0` | **10/10 passed** (TC1–TC10) | 7.3 s | [`raw/run-regression.txt`](raw/run-regression.txt) |
| HTML report | final command `--reporter=html` | 1/1 passed | 3.3 s | `playwright-report/index.html` (not committed — attached by the student) |
| Teardown | anonymous GET of every annotated id | **18 ids, all 404** (final + 5 stability runs) | — | [`raw/teardown-proof.txt`](raw/teardown-proof.txt) |

## 5. Quality gate checklist

| Item | Evidence (command → result) |
|---|---|
| tsc clean | `npm run typecheck` → exit 0 ([`raw/run-final.txt`](raw/run-final.txt)) |
| No assertions in POs | `grep "expect(" src/ui src/api` → 0 ([`raw/skill-pom-architect-Review.txt`](raw/skill-pom-architect-Review.txt)) |
| Aliases only | `test-standards` Rule 1 ✅ ([`raw/skill-test-standards-Review.txt`](raw/skill-test-standards-Review.txt)) |
| Locator hierarchy, CSS justified | 3 new CSS scopes with `// locator:` reasons; 0 positional ([`raw/skill-ui-locator-wait-standard-M1-M5.txt`](raw/skill-ui-locator-wait-standard-M1-M5.txt)) |
| No `waitForTimeout` | `grep waitForTimeout src tests` → 0 (R13 ✅) |
| Created data deleted after every run | 18/18 ids 404; orphan count unchanged by the passing runs ([`raw/teardown-proof.txt`](raw/teardown-proof.txt)) |
| Parallel-safe | `--repeat-each=5 --workers=4` → 5/5; M5 ✅ HERMETIC ([`raw/skill-spec-data-standard-M5.txt`](raw/skill-spec-data-standard-M5.txt)) |
| Lint | `npx eslint src tests` → exit 0 · `npx prettier --check --end-of-line auto <changed files>` → clean |

## 6. Automation coverage

| TC step | Automated | Notes |
|---|---|---|
| P1–P3 preconditions | ✅ | API (`workerUser`, `createdArticle`) + UI login (`signedInArticlePage`) |
| 1 Open article, button enabled | ✅ | |
| 2 Open panel, empty field | ✅ | |
| 3 Type comment | ✅ | |
| 4 Save → 201 + alert | ✅ | response captured with `waitForResponse` |
| 5 Reload → text + author | ✅ | Reload needed because of the product race (run1 §2) |
| Postconditions | ✅ | `cleanComments` → `createdArticle` → `workerUser` |

5/5 steps automated, 0 manual: the handoff marked every step automatable and feasibility found no hard limit.

## 7. Skill feedback

| Skill | Triggered correctly? | Expected format? | Ambiguous rules | Conflicts | Manual intervention | Proposed change |
|---|---|---|---|---|---|---|
| `spec-requirements-standard` | Yes (M0) | Yes | — | — | — | — (run 1 feedback stands) |
| `spec-data-standard` | Yes (M0, M4, M5) | Yes | **R15** does not say whether a UI login that *is the behaviour under test* counts as a second session. **R7** says "UI labels excluded" but not HTTP status codes. | R1 vs `test-standards` Rule 4 (below) | Gate B decisions | R15: allow a documented `// spec-data: R15 — <reason>` exception; R7: list status codes as data values |
| `lifecycle-architect` | Yes (Add, Review) | Yes | The decision table has no row for "the UI creates the resource; teardown only" | — | Gate B (listener vs id registration) | Add a `clean<Resource>` variant: "records ids created during the test and deletes them" |
| `ui-locator-wait-standard` | Yes (M0, M1–M6) | Yes | — | — | DOM observation needed a signed-in session (student approval) | M0: note that signed-in-only elements need an approved observation identity |
| `pom-architect` | Yes | Yes | Returning the API response from a PO action (`saveComment`) is not covered either way | — | — | State that a PO action may return captured response data (no assertion) |
| `test-standards` | Yes | Yes | — | **Rule 4** requires auth fixtures to depend on `authenticatedPage` (shared `users.appUser`), which `spec-data-standard` R1 forbids for data-mutating tests | Kept the worker login; reported | Rule 4: accept a fixture that logs in a `worker<Resource>` identity when the test mutates data |
| `spec-standards` | Yes | Yes | — | Prompt path `tests/ui/<suite>/sites/<site>/…` vs R1 `tests/ui/{suite}/{feature}` → skill wins | — | — |
| `git-standards` | At Gate C | — | — | — | Gate C | — |

## 8. Iteration log

| # | Trigger | Change in code / TC | Change in prompt / skill | Why |
|---|---|---|---|---|
| 1 | Gate A (run 1) — author oracle TBD | TC10 author = `{firstname} {lastname}` (observed) | — | Rendered value must be observed (M2 step 2); student allowed one read-only login |
| 2 | Gate B — R15 conflict | `signedInArticlePage` logs in as `workerUser` with a `// spec-data: R15` justification | Proposed R15 exception (§7) | UI login is the user flow; GAD JWTs stay valid, so teardown keeps its token |
| 3 | Gate B — R12 / R4 cleanup of a UI-created comment | `cleanComments` listens for `POST /api/comments` 201 and deletes exactly those ids | Proposed decision-table row (§7) | Deletes only this test's data, even when an assertion fails |
| 4 | Gate L — two "Add Comment" buttons | `addCommentButton` scoped to `#containerCommentsQuickMenu` | — | Unscoped role → strict-mode violation (count 2); student chose the page button |
| 5 | First run failed (`"251"` vs `251`) — **test bug** | Oracle `String(createdArticle.id)`; `Comment.article_id: number \| string`; TC step 4 updated | — | Exact equality kept; the type assumption was wrong (fix 1 of 3) |
| 6 | Stage 4 — `spec-data-standard` R7 literal `201` | `commentsData.createdStatus` | Proposed R7 clarification (§7) | Expected values live in `src/data` |
| 7 | HTML re-run: teardown `DELETE /api/comments/334 → 404` (comment already `_inactive`) | **No change** (student decision) | — | Not reproduced in 47 more runs; a tolerant cleanup could hide real leaks |
| 8 | Stability attempt — GAD crashed (`EPERM` renaming `db.json`) — **environment** | No change; same command repeated after restart → 5/5 | Adapted prompt rule: keep env-failure output, repeat the same command once | Not a test failure; no parameter changed to work around it |
| 9 | Crash orphans (users 21–27, articles 277–280, comment 352) | Articles + comment deleted as GAD admin (student approval); users not deletable (401) | — | GAD only lets a user delete itself; passwords died with the crashed workers |

## 9. Open questions

1. **Product race (GAD):** the comment list refreshes before the POST completes; report as a bug?
2. **Markup requests (ADR-005):** associate `<label>` with the comment textarea; add test ids to the
   "Add Comment" buttons and the panel.
3. **GAD stability on Windows:** json-server crashes with `EPERM` on `db.json` rename under 4 workers;
   CI already runs with 1 worker (`playwright.config.ts`). Worth a note in the README runbook?
4. **Orphan users 18, 20, 21–27** cannot be deleted through the API; reset GAD's DB when convenient.
5. Teardown 404 on comment 334 (iteration #7) — root cause unknown; watch for recurrence.
6. `[ASSUMPTION]` none open. TC10 is not restricted to chromium in `playwright.config.ts` (shared
   config, out of scope); the evidence runs use `--project=chromium`.
7. Missing variants from run 1 §6 (anonymous, empty body, cancel) are candidates for TC11+.
