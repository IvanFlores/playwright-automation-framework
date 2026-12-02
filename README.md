# Playwright Automation Framework

UI + API test automation for **GAD (GUI API Demo)** built with
[Playwright Test](https://playwright.dev) and TypeScript, developed in the Jalasoft Web Automation
course. It uses the Page Object Model, custom fixtures and TC-numbered specs. Its architecture and git
conventions are enforced by Claude Code skills (see [AI skills](#ai-skills-claude-code-claudeskills)).

- UI tests run against the GAD instance in `BASE_URL` (e.g. `http://localhost:3001`).
- API tests run against `API_BASE_URL` (default: JSONPlaceholder).
- How-to details: [USAGE.md](USAGE.md). Architecture decisions: [docs/decisions](docs/decisions).

## Structure

```
src/
  config/Env.ts        # validated env vars, loads .env / .env.<TEST_ENV>
  ui/pages/            # page objects (extend BasePage, locators as getters)
  ui/components/       # reusable component objects (nav bars, modals, tables)
  api/
    client/ApiClient.ts  # only HTTP entry point; throws on non-2xx
    endpoints/           # API path constants per resource
    models/              # request/response interfaces
    controllers/         # Auth, Article, Comment, User (GAD) and Post (JSONPlaceholder) operations
  fixtures/index.ts    # custom `test`: page objects + API lifecycle fixtures (`@fixtures`)
  data/                # test data (users, messages, factories prefixed with TEST_DATA_PREFIX)
tests/
  ui/smoke/<feature>/TC{N}-<name>.spec.ts       # critical-path UI test cases
  ui/regression/<feature>/TC{N}-<name>.spec.ts  # negative / edge-case UI test cases
  api/                 # API-only specs (api project)
  setup/auth.setup.ts  # optional login-once storageState setup
scripts/orphan-check.ts  # `npm run data:orphans` — leftover test data in GAD
docs/test-cases/gad/   # TC specifications (spec-requirements-standard) — TC1–TC10
docs/prompts/          # course prompts (original + adapted overrides)
docs/decisions/        # ADRs (required before adding a hub mode)
docs/evidence/         # skill execution reports and screenshots
.claude/skills/        # AI skills (see "AI skills" below)
.github/workflows/     # CI (Playwright run + HTML report artifact)
```

## UI test cases (GAD, `BASE_URL`)

| TC | Suite | Feature | Verifies |
|---|---|---|---|
| TC1 | smoke | login | valid login greets the user by email — [spec](docs/test-cases/gad/login-test-cases.md) |
| TC2 | regression | login | invalid credentials show an error, user stays signed out — [spec](docs/test-cases/gad/login-test-cases.md) |
| TC3 | smoke | home | signed-in greeting on the landing page — [spec](docs/test-cases/gad/home-test-cases.md) |
| TC4 | smoke | home | user menu button for a signed-in user — [spec](docs/test-cases/gad/home-test-cases.md) |
| TC5 | smoke | articles | article list renders, pagination starts on page 1 — [spec](docs/test-cases/gad/articles-test-cases.md) |
| TC6 | regression | articles | search with no match shows "No data" — [spec](docs/test-cases/gad/articles-test-cases.md) |
| TC7 | regression | articles | "Items/Page" limits the list size — [spec](docs/test-cases/gad/articles-test-cases.md) |
| TC8 | smoke | articles | search finds an article created through the API (pre/postcondition via API) — [spec](docs/test-cases/gad/articles-test-cases.md) |
| TC9 | regression | comments | article page shows a comment created through the API (pre/postconditions via API) — [spec](docs/test-cases/gad/comments-test-cases.md) |
| TC10 | regression | comments | a signed-in user adds a comment through the UI; it is listed with its exact text and author (UI-created comment deleted by `cleanComments`) — [spec](docs/test-cases/gad/comments-test-cases.md) |

TC8, TC9 and TC10 are tagged `@mutates-data` (`npx playwright test --grep-invert @mutates-data` skips them).

### API preconditions and postconditions

Lifecycle fixtures in `src/fixtures/index.ts` prepare data through GAD's REST API before the test
and delete it after `use()`, even when the test fails:

| Fixture | Scope | Precondition (setup) | Postcondition (teardown) |
|---|---|---|---|
| `workerUser` | worker | `POST /api/users` → `POST /api/login` (one token per worker) | `DELETE /api/users/:id` after the worker's last test |
| `createdArticle` | test | `POST /api/articles` with `workerUser`'s token | `DELETE /api/articles/:id` |
| `createdComment` | test | `POST /api/comments` on `createdArticle` | `DELETE /api/comments/:id` (before the article) |

Each parallel worker writes data as its own throwaway GAD user, so workers never share the data they
create. Generated data starts with `TEST_DATA_PREFIX` (`qa_`); `npm run data:orphans` lists anything
left behind (exit code 1).

Specs only inject them (`async ({ createdArticle, articlesPage }) => …`); they never build an
`ApiClient` or controller. The rules are in the `lifecycle-architect` skill.

## AI skills (Claude Code, `.claude/skills/`)

| Skill | Owns | Trigger |
|---|---|---|
| `automation-architect` | hub — Mode 1 pipeline, 2 structure, 3 scaffold, 4 git, 5 lifecycle, 6 TC quality review | "apply architecture" |
| `lifecycle-architect` | API layer + API setup/teardown fixtures (R1–R8, R10, R11); Review / New / Add | "lifecycle review", "scaffold api" |
| `spec-requirements-standard` | TC specifications in `docs/test-cases/` (Q1–Q13); M0 assess · M1 write · M2 refine · M3 coverage · M4 handoff — added M7 | "assess test cases", "refine test case TC8" |
| `spec-data-standard` | test data robustness (R1–R15); M0 maturity · M1 isolation · M2 sourcing · M3 environments · M4 exact values · M5 verification — added M7 | "assess test data", "verify robustness" |
| `ui-locator-wait-standard` | locators and waits (R1–R20); M0 maturity · M1 locator strategy · M2 uniqueness · M3 actions · M4 waits · M5 polling/timeouts · M6 verification — added M8-9 | "assess locators", "verify interactions" |
| `pom-architect` | Page Object rules 1–8 | "check page objects" |
| `test-standards` | spec code quality rules 1–8 | "check test standards" |
| `spec-standards` | TC folders, file names, TC IDs, `test.step()` (R1–R5) | "check spec structure" |
| `git-standards` | branch / commit / PR conventions (C1–C4, E1–E5) | "check git" |

## Getting started

Prerequisites: Node.js 20+, a running GAD instance, and a GAD account for the
`authenticatedPage` fixture.

```bash
npm install
npx playwright install
cp .env.example .env    # set BASE_URL, TEST_USERNAME, TEST_PASSWORD
npm run test:chromium
npm run report
```

`src/config/Env.ts` stops the run with a clear message if a required variable is missing.

## Conventions

- Import `test`/`expect` from `@fixtures`, never directly from `@playwright/test`.
- Locators live in page/component objects; specs contain intent and assertions only.
- Locator hierarchy (`ui-locator-wait-standard` R1): GAD's `data-testid` contract first (when the
  element carries it) → role → label → placeholder → text → alt text → title → CSS/XPath with a
  `// locator:` reason. No positions without a business rule.
- Wait for the terminal state of every state-changing action; no fixed sleeps; polling is bounded
  (`timeout` + `intervals` + message).
- One TC per file, steps in `test.step()`, tags via the `tag` option (`@smoke`, `@regression`).
  Run with `npm run test:smoke`.
- Git: branches `test/<scope>` or `fix/<scope>`; commits `type(scope): description`
  (feat, fix, refactor, chore, docs); PRs into `main`.
- Tests must be independent and parallel-safe; create data via factories/API, clean up after.
- Environments: set `TEST_ENV=staging` to load `.env.staging`.

## Adding a page

1. Create `src/ui/pages/MyPage.ts` extending `BasePage` (getters + async actions only).
2. Register it in `src/fixtures/index.ts` (depend on `authenticatedPage` if it needs login).
3. Add `tests/ui/<suite>/<feature>/TC{N}-<name>.spec.ts`:
   `test('TC{N}: …', { tag: '@smoke' }, async ({ myPage }) => { await test.step(…) })`.
4. Run the `automation-architect` skill ("apply architecture") to check the result.

## Authentication

Each test logs in through the `authenticatedPage` fixture with `TEST_USERNAME` / `TEST_PASSWORD`.
To log in once instead, add a `setup` project (`testMatch: /.*\.setup\.ts/`) to
`playwright.config.ts` and point the UI projects' `storageState` at the file written by
`tests/setup/auth.setup.ts`.

## BDD layer (Cucumber)

Gherkin scenarios in `features/` reuse the same page objects and `ApiClient` as the
Playwright Test specs.

```
features/
  *.feature            scenarios (Gherkin)
  steps/               step definitions (thin: delegate to page objects / ApiClient)
  support/world.ts     per-scenario World: browser, page, api client, scratch `data`
  support/hooks.ts     Before/After: launches browser (or API client for @api), screenshot + trace on failure
cucumber.cjs           profiles: default, smoke, regression, api
```

| Command | What it does |
|---|---|
| `npm run bdd` | All scenarios |
| `npm run bdd:smoke` / `bdd:regression` / `bdd:api` | Profile by tag |
| `npm run bdd:headed` | Visible browser |
| `npm run bdd:dry-run` | Validate that every step is defined, run nothing |

Options via env vars: `PW_BROWSER=firefox|webkit|chromium`, `HEADLESS=false`, `PARALLEL=4`.
Reports are written to `reports/` (HTML, JSON, JUnit; traces for failed scenarios in `reports/traces/`).
Tag a scenario `@api` to get an API client instead of a browser.
