# Run 1 — Specify · TC10 (Create mode)

- **Prompt:** [`docs/prompts/TC-lifecycle/tc-lifecycle-run1-specify-prompt.adapted.md`](../../../prompts/TC-lifecycle/tc-lifecycle-run1-specify-prompt.adapted.md)
- **Date:** 2026-12-02 · **Site:** GAD (`BASE_URL=http://localhost:3001`) · **Browser:** chromium
- **TC file:** [`docs/test-cases/gad/comments-test-cases.md`](../../../test-cases/gad/comments-test-cases.md) → `### TC10`
- **Requirement:** `GAD-COM-ADD` [DERIVED]

## 1. Execution trace

| Stage | Skill + mode | Status | Input consumed | Key output / decision |
|---|---|---|---|---|
| 0 Choose target | — | Executed | Exercise: "write a new one … or improve one" | **Create TC10** chosen by the student over Improve TC9: TC9 has no state-changing UI action (needed by concept-check Q5) |
| 1a Write | `spec-requirements-standard` M1 | Executed | TC intent + page source of `/article.html`, `/js/article.js`, `/js/header.js` (observed 2026-12-02) | Draft v1 of TC10 with 2 `[DERIVED]` ACs and **2 TBDs** (author name for a signed-in viewer; list refresh after Save) |
| 1b Assess | M0 | Executed | Draft v1 | **68 % Needs refinement**; failed Q5, Q6, Q8, Q13 → [`raw/spec-requirements-m0-before.txt`](raw/spec-requirements-m0-before.txt) |
| 1b Fix | M1 step 3 loop (M2 technique) | Executed | 4 violation blocks | Step split, exact Save oracle + failure states, `{commentId}` captured; TBD-2 resolved from page source (reload step) |
| 1b Re-assess | M0 | Executed | Draft v2 | 100 % but **not Ready** (TBD-1 open) → [`raw/spec-requirements-m0-after.txt`](raw/spec-requirements-m0-after.txt) |
| 1d Feasibility | read-only observation | Executed | Page source of every page in the flow | Automatable; no CAPTCHA/iframe; product race found → [`raw/feasibility.txt`](raw/feasibility.txt) |
| **Gate A** | — | **Stopped** | TBD-1 | Proposed 3 options; **student chose "allow one login observation"** with the seeded account |
| Gate A follow-up | read-only signed-in observation | Executed | Student decision | Signed-in viewer sees `{firstname} {lastname}` (observed 2026-12-02) → appended to `raw/feasibility.txt` |
| 1c Handoff | M4 | Executed | TC10 Ready (100 %, no TBD) | Handoff YAML appended under TC10 |

## 2. Requirement gaps

- **Derived ACs** (no formal requirement exists): AC1 — a signed-in user can open the "Add New
  Comment" form on an article page; AC2 — saving a non-empty comment confirms it and lists it under
  the article with its text and author. Source: page source observed 2026-12-02.
- **Contradiction between the TC intent and the product:** the intent says the comment "is shown
  under the article" after Save. GAD starts the list refresh *before* the POST resolves
  (`handleCommentCreate` → `issueCommentPostRequest(data, issueGetRequest(article_id))`), so the
  list right after Save is non-deterministic. The TC asserts after a reload (step 5) and reports the
  race as open question 1 instead of asserting it.
- **Visibility rule:** the author's last name is masked for anonymous visitors (TC9) but shown to
  signed-in viewers; TC10's oracle depends on the viewer being signed in (TBD-1, resolved at Gate A).
- **Duplicated control:** two "Add Comment" buttons exist in the templates (`#add-new-comment` in the
  menu, `#add-new` on the page). Flagged for Gate L in run 2.
- `[ASSUMPTION]`: none left open.

## 3. Assessment (before → after)

| TC | Before (M1 draft v1) | After (handoff) | Evidence |
|---|---|---|---|
| TC10 | **68 % · Needs refinement** (+2 TBD) | **100 % · Ready** (0 TBD) | [`raw/spec-requirements-m0-before.txt`](raw/spec-requirements-m0-before.txt) → [`raw/spec-requirements-m0-after.txt`](raw/spec-requirements-m0-after.txt) |

Failed Q-rules on the draft:

| Rule | Sev. | One-line reason | Fixed by |
|---|---|---|---|
| Q5 `ONE_ACTION_PER_STEP` | WARNING | Step 3 typed *and* clicked Save | Split into steps 3 (type) and 4 (Save) |
| Q6 `EXACT_ORACLE` | ERROR | "the comment is listed" = presence only; async Save had no failure state | Exact alert text + 201 body; failure states named; listing moved to step 5 with exact text/author |
| Q8 `VERIFIABLE_ORACLE` | ERROR | "the new comment card" had no unique reference | Card identified by captured `{commentId}` |
| Q13 `STEP_REFERENCES_VALID` | ERROR | Cleanup used `{commentId}` that no step captured; "created in step 3" step reference | `{commentId}` captured in step 4, referenced by name |

Change log: TC10 → "Change log (M1 → M0 fixes)" and "Change log (Gate A)".

## 4. Feasibility & automation decision

| TC | Decision | Evidence |
|---|---|---|
| TC10 | **Automatable** | Login form has no CAPTCHA/bot protection; every element of the flow is in page source; Save response carries the new id; cleanup endpoint already used by TC9 → [`raw/feasibility.txt`](raw/feasibility.txt) |

## 5. Handoff

TC10 is Ready. M4 block (copied from the TC file):

```yaml
tc: TC10
title: Add a comment to an article through the UI
spec: tests/ui/regression/comments/TC10-add-comment-through-ui.spec.ts
suite: regression
tags: ['@regression', '@mutates-data']
automation: automatable
fixtures:
  identity: workerUser
  state: [createdArticle, cleanComments]
  page: signedInArticlePage
data:
  - { name: user, class: transactional, source: factory }
  - { name: articleTitle, class: transactional, source: factory }
  - { name: commentBody, class: transactional, source: factory }
  - { name: commentAuthor, class: reference, source: derived }
  - { name: createdMessage, class: reference, source: dataset }
captured: [commentId]
steps:
  - action: open /article.html?id={articleId}
    oracle: title = createdArticle.title; "Add Comment" button enabled
  - action: click "Add Comment"
    oracle: panel heading = "Add New Comment"; Comment field value = ""
  - action: type {commentBody} in the Comment field
    oracle: Comment field value = {commentBody}
  - action: click "Save"
    oracle: POST /api/comments → 201, body = {commentBody}, article_id = {articleId} (capture {commentId});
            alert = "Comment was created"
    failure: alert "Comment was not created" or non-201
  - action: reload /article.html?id={articleId}
    oracle: card {commentId} — comment text = {commentBody}; author = {commentAuthor}
postconditions:
  - {commentId} deleted by id with workerUser's token (test teardown, also after a failed assertion)
  - createdArticle deleted by id (test teardown, after the comment)
  - workerUser deleted by id with its own token (worker teardown)
```

Fixture names (`cleanComments`, `signedInArticlePage`) are proposals, validated at Gate B in run 2.

## 6. Missing variants (info only — M3 not requested)

| AC | Technique | Missing variant |
|---|---|---|
| AC1 | auth | Anonymous visitor: no enabled "Add Comment" button |
| AC2 | boundary | Empty comment body → GAD's response/oracle unknown (TBD) |
| AC2 | auth | Another user's article: comment allowed, author = commenter |
| AC2 | state transition | Cancel discards the typed text (Cancel reloads the page) |

## 7. Skill feedback — `spec-requirements-standard`

| Question | Finding |
|---|---|
| Triggered correctly? | Yes — M1 → M0 → M4 by mode name. |
| Output in the expected format? | Yes — violation blocks and ASSESSMENT summary match the skill templates (`raw/spec-requirements-m0-*.txt`). |
| Ambiguous rules | (1) **Create mode has no "before"**: M2 defines `before → after`, M1 does not. I used *M0 on the M1 draft* as "before". (2) **Q6 vs async steps:** the rule asks for terminal + failure states but the template has no column for failure states; I put them in the oracle cell. (3) **Source-code evidence:** M2 step 2 demands "the rendered value as the test's user sees it"; server source alone was not accepted as an oracle → correctly forced Gate A. |
| Conflicts | **M1 step 4 vs prompt run rule:** M1 says "add the README index row"; the prompt says "write only the target TC sections and the evidence report". Not resolved silently: README row deferred to run 2 Stage 6 (docs sync). |
| Manual intervention | Gate A decision (student): allow one signed-in observation with the seeded account. |
| Proposed skill change | (a) M1: "the first M0 on the draft is the *before* score". (b) Template: optional `Failure state` column for asynchronous steps. (c) Project Context: `comments-test-cases.md (TC9, TC10)`. (d) Note that a signed-in observation needs the user's approval because it submits a form. |

## 8. Open questions

1. **Product race (GAD):** after Save the comment list refreshes before the POST completes; should
   this be reported as a bug and a TC added for "listed without reload" once fixed?
2. Empty-comment behaviour is unknown (missing variant AC2 boundary).
3. README index row for TC10 — to be added in run 2 Stage 6 (conflict above).
4. The duplicated "Add Comment" button must be resolved with a scoped locator at Gate L.
