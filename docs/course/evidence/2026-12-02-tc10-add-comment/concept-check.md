# Concept check — TC10 (Add a comment to an article through the UI)

Spec: `tests/ui/regression/comments/TC10-add-comment-through-ui.spec.ts` (below: `spec:<line>`) ·
fixtures: `src/fixtures/index.ts` (`fx:<line>`) · Page Object: `src/ui/pages/ArticlePage.ts` (`po:<line>`).

## Part A — Core concepts

**1. Test lifecycle.**
- **Specify:** `docs/test-cases/gad/comments-test-cases.md` § TC10 (M1 → M0 68 % → 100 % → M4 handoff; `run1-specify.md` §1, §3).
- **Arrange:** fixtures `workerUser` (fx:134), `createdArticle` (fx:158), `signedInArticlePage` (fx:108), `cleanComments` (fx:180), plus the comment body from `buildComment()` at spec:18.
- **Act:** steps 2–4: `openNewCommentPanel()`, `typeComment()`, `saveComment()` (spec:30, 36, 42).
- **Assert:** web-first assertions in every step (spec:25–26, 31–32, 37, 43–50, 56–57).
- **Run:** Stage 5 → `raw/run-final.txt`, `raw/run-stability.txt`, `raw/run-regression.txt`.

**2. Setup and teardown.** Setup: `workerUser` creates the user once per worker (fx:134) and `createdArticle` creates the article per test (fx:158). Teardown: `cleanComments` deletes the comment ids it saw in `POST /api/comments` 201 responses (fx:197–201), then `createdArticle` deletes the article (fx:162), then `workerUser` deletes the user (fx:150).
- **Without teardown, the next run** would still pass (all data is unique), but `qa_` comments, articles and users would pile up in GAD and the orphan check would grow.
- **A parallel worker** would also be exposed: GAD reuses user ids and never cascades deletes, so a leftover could end up under another worker's identity.
- **Proof:** `raw/teardown-proof.txt` lines 9–12 and 35: 18 ids, all 404. When GAD crashed mid-run, the teardown could not run, and users 21–27 became real orphans. That is exactly the failure mode teardown prevents.

**3. Locators** (`run2-automate.md` §3).
- **`alert` → `getByTestId('alert-popup')`** (po:20) is tier 1, because GAD's test-id contract (ADR-005) is on that element. A CSS class like `.alert` would break when the styling changes. `.nth()` would depend on how many alerts are on the page.
- **`addCommentButton` → `getByRole('button', { name: 'Add Comment' })`, scoped to `#containerCommentsQuickMenu`** (po:25). Role is the top tier for an element without a test id. The scope is needed because the unscoped role matched 2 buttons (`raw/skill-ui-locator-wait-standard-M0.txt:28` vs `:33`). With `.nth(1)`, the test would silently click the wrong button as soon as GAD reorders its menu. A bare `#add-new` id does not express what the user sees.

**4. Assertions.**
- **Exact:** `expect(articlePage.commentAuthor(comment.id)).toHaveText(fullName(workerUser))` (spec:57). It fails if the name is wrong, masked or missing.
- **Presence only:** `expect(articlePage.newCommentHeading).toBeVisible()` (spec:31). It only proves the panel opened. This is deliberate: the heading is located by its own text, so checking that text again would prove nothing.
- **Why the exact one is stronger:** it compares a value. Its expected value comes from data the test created (`workerUser`'s firstname and lastname) and from the product rule observed at Gate A: signed-in viewers see the full last name (`raw/feasibility.txt:43`).

**5. Waits.** The state-changing action is **Save** (spec:42 → po:63).
- **How it waits:** `saveComment()` starts `waitForResponse(POST /api/comments)` *before* the click and returns when GAD answers. The spec then waits for the terminal state: status 201 and the alert text "Comment was created" (spec:43–50). The failure states are "Comment was not created" or a non-201 response.
- **Why not `waitForTimeout`:** a fixed sleep either wastes time or is too short on a slow GAD. It also proves nothing about the outcome, while the condition-based wait finishes as soon as the real terminal state exists.

**6. Flakiness.** `--repeat-each=5 --workers=4` (`raw/run-stability.txt`) runs 4 copies at the same time, so it exposes **data collisions and shared-state bugs** that a single run cannot. Examples: two workers using the same user or article, non-unique comment bodies, a cleanup that deletes another worker's data, or one session invalidating another. It also exposed an **environment** limit: GAD crashed with `EPERM` on `db.json` under 4 workers (`raw/run-stability-attempt-gad-crash.txt`), something a single run never showed.

## Part B — AI as an assistant (Q9, Q10, Q12)

**9. A skill rule that caught something I would have missed.** `spec-data-standard` **R15 SINGLE_SESSION_PER_IDENTITY** (`raw/skill-spec-data-standard-M0.txt:24`).
- **The violation:** the handoff signed the browser in as `workerUser` through the UI while the same user already held an API token. That is two sessions for one identity in one test.
- **Why it mattered:** I would have written the UI login without thinking about the teardown token. The rule forced the check that GAD tokens stay valid, and the justification is now in the code (fx:105–107; Gate B).
- **Also caught:** `ui-locator-wait-standard` M2 (R5–R8) flagged the duplicated "Add Comment" button before any code existed (count = 2).

**10. Where the AI stopped and asked.** At **Gate A**, TC10 scored 100 % but kept TBD-1: the author name a *signed-in* viewer sees.
- **Why it stopped:** the GAD server source suggested `{firstname} {lastname}`, but the skill requires the *rendered* value, and prompt 1 forbids submitting forms (including the login form) while observing.
- **What it asked:** three options. I allowed one read-only login with the seeded account (`run1-specify.md` §1; `raw/feasibility.txt` "Gate A resolution").
- **Was it right:** yes. Guessing would have produced an oracle copied from TC9 (`{firstname} ****`), which is wrong for a signed-in user.

**12. A limit of AI-assisted automation observed.**
- **The wrong assumption:** the AI assumed the comment's `article_id` is a number, because the API model and TC9 use numbers. The first run failed with `Expected: 251 · Received: "251"` (`raw/run-first.txt:19`).
- **How the workflow caught it:** "run first, classify before fixing". It was classified as a test bug, not a product bug. The fix kept an exact `toBe` with the real type (spec:49; iteration log #5) instead of loosening the check.
- **A second limit:** when the AI could not reproduce the teardown 404, the workflow had it stop and ask instead of adding a tolerant cleanup (iteration log #7).
