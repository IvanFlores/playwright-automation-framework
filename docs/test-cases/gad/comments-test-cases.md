# GAD — Comments test cases

Specifications owned by `spec-requirements-standard`. Index: README "Test cases".

### TC9: Show a comment created through the API on its article page

| Field | Value |
|-------|-------|
| Requirement / AC | GAD-COM-VIEW · AC1: the article page lists every comment of the article with its author and text |
| Objective | Prove that the article page renders backend comment data exactly (text and author), not just that a comment block exists |
| Priority | Medium |
| Suite | regression |
| Type | positive |
| Tags | `@regression` · `@mutates-data` |
| Automation | Automatable |
| Spec | `tests/ui/regression/comments/TC9-article-shows-api-created-comment.spec.ts` |

**Preconditions**

| # | State | Provisioned by | Scope |
|---|-------|----------------|-------|
| P1 | A GAD user `{user}` exists that no other worker uses, with a valid API token | API — `POST /api/users`, `POST /api/login` (fixture `workerUser`) | worker |
| P2 | An article `{articleId}` owned by `{user}` exists with `{articleTitle}` / `{articleBody}` | API — `POST /api/articles` with `{user}`'s token (fixture `createdArticle`) | test |
| P3 | A comment `{commentId}` by `{user}` on `{articleId}` exists with `{commentBody}` | API — `POST /api/comments` with the same token (fixture `createdComment`) | test |

**Test data**

| Item | Value or generation rule | Class | Source |
|------|--------------------------|-------|--------|
| user | as TC8 (`buildUser(parallelIndex)`); unique `{firstname}` | Transactional | factory |
| userPublicName | `{firstname} ****` — GAD masks the last name for visitors who are not logged in | Reference (product rule) | `publicName()` in `users.data.ts` |
| articleTitle / articleBody | `{prefix}article {suffix}` / `{prefix}body {suffix}` | Transactional | factory `buildArticle(parallelIndex)` |
| commentBody | `{prefix}comment {suffix}` | Transactional | factory `buildComment(articleId, parallelIndex)` |
| prefix | `qa_` | Environment | `Env.testDataPrefix` |

**Steps**

| # | Action | Expected result (oracle) |
|---|--------|--------------------------|
| 1 | Open `/article.html?id={articleId}` | Title text = `{articleTitle}`; body text = `{articleBody}`; author text = `{userPublicName}` |
| 2 | Read the comment card of `{commentId}` | Comment text = `{commentBody}`; comment author text = `{userPublicName}` |

**Postconditions**

| State after the test | Cleanup | Scope |
|----------------------|---------|-------|
| `{commentId}` no longer exists | `DELETE /api/comments/{commentId}` (fixture `createdComment`, torn down first) | only the comment created by this TC |
| `{articleId}` no longer exists | `DELETE /api/articles/{articleId}` (fixture `createdArticle`) | only the article created by this TC |
| `{user}` no longer exists (after the worker's last test) | `DELETE /api/users/{userId}` (fixture `workerUser`) | only the identity of this worker |

**Risks / notes** — `createdComment` must be set up before the page is opened (the page renders
comments on load). Deleting a user does not cascade in GAD, so the user is deleted last.

**Change log (M2, 2026-11-23)**

- Q1 / Q2 / Q12 — metadata table, objective and automation decision added.
- Q3 — preconditions table; the token owner is now the worker identity (P1), shared by P2 and P3.
- Q4 — every value declared with rule, class and source.
- Q5 / Q13 — two numbered steps; the fixture-order sentence moved to Risks / notes.
- Q6 — exact oracles for title, body, author and comment text ("shows a comment" was presence only).
- Q8 — the comment is identified by `{commentId}` and a unique `{commentBody}`.
- Q10 — per-worker identity replaces the shared account.

**Change log (M2 iteration 2, 2026-11-23 — after the first automated run)**

- Q6/Q8 — author oracle was `{firstname} {lastname}`; the first run showed `qa_worker ****`
  (GAD masks the last name for anonymous visitors). Oracle is now `{firstname} ****`, and the
  firstname is unique per worker so the oracle identifies this worker's user.

**Automation handoff (M4)**

```yaml
tc: TC9
title: Show a comment created through the API on its article page
spec: tests/ui/regression/comments/TC9-article-shows-api-created-comment.spec.ts
suite: regression
tags: ['@regression', '@mutates-data']
automation: automatable
fixtures:
  identity: workerUser              # spec-data-standard M1
  state: [createdArticle, createdComment]   # comment torn down before article
  page: articlePage                 # declared after createdComment
data:
  - { name: user, class: transactional, source: factory }
  - { name: articleTitle, class: transactional, source: factory }
  - { name: articleBody, class: transactional, source: factory }
  - { name: commentBody, class: transactional, source: factory }
captured: [articleTitle, articleBody, commentBody, userPublicName]
steps:
  - action: open /article.html?id={articleId}
    oracle: title = createdArticle.title; body = createdArticle.body; author = publicName(workerUser)
  - action: read comment card {commentId}
    oracle: comment text = createdComment.body; comment author = publicName(workerUser)
postconditions:
  - createdComment, then createdArticle deleted by id (test teardown)
  - workerUser deleted by id with its own token (worker teardown)
```

### TC10: Add a comment to an article through the UI

| Field | Value |
|-------|-------|
| Requirement / AC | GAD-COM-ADD [DERIVED] · AC1: a signed-in user can open the "Add New Comment" form on an article page · AC2: saving a non-empty comment confirms it and lists it under the article with its text and author |
| Objective | Prove that a comment typed in the UI is persisted for the right article and rendered back with the exact text and author, so readers see what the commenter wrote |
| Priority | High |
| Suite | regression |
| Type | positive |
| Tags | `@regression` · `@mutates-data` |
| Automation | Automatable |
| Spec | `tests/ui/regression/comments/TC10-add-comment-through-ui.spec.ts` |

**Preconditions**

| # | State | Provisioned by | Scope |
|---|-------|----------------|-------|
| P1 | A GAD user `{user}` exists that no other worker uses, with a valid API token | API — `POST /api/users`, `POST /api/login` (fixture `workerUser`) | worker |
| P2 | An article `{articleId}` owned by `{user}` exists with `{articleTitle}` and no comments | API — `POST /api/articles` with `{user}`'s token (fixture `createdArticle`) | test |
| P3 | The browser is signed in as `{user}` | UI login on `/login/` with `{user}`'s credentials (page fixture `signedInArticlePage`) | test |

**Test data**

| Item | Value or generation rule | Class | Source |
|------|--------------------------|-------|--------|
| user | as TC9 (`buildUser(parallelIndex)`); unique `{firstname}` | Transactional | factory |
| articleTitle | `{prefix}article {suffix}` | Transactional | factory `buildArticle(parallelIndex)` |
| commentBody | `{prefix}comment {suffix}` | Transactional | factory `buildComment(articleId, parallelIndex).body` |
| commentAuthor | `{firstname} {lastname}` of `{user}` — GAD masks the last name only for anonymous visitors (TC9); a signed-in viewer sees it in full (observed 2026-12-02) | Reference (product rule) | derived from `{user}`; rule in `users.data.ts` |
| commentId | id of the comment created by the "Save" click | Transactional (captured) | `POST /api/comments` 201 response of step 4 |
| createdMessage | `Comment was created` (failure text: `Comment was not created`) | Reference (product text) | page source `/js/article.js` `showResponseOnCreate`, observed 2026-12-02 |
| prefix | `qa_` | Environment | `Env.testDataPrefix` |

**Steps**

| # | Action | Expected result (oracle) |
|---|--------|--------------------------|
| 1 | Open `/article.html?id={articleId}` | Title text = `{articleTitle}`; "Add Comment" button is enabled |
| 2 | Click "Add Comment" | Panel heading text = "Add New Comment"; Comment field value = empty string |
| 3 | Type `{commentBody}` in the Comment field | Comment field value = `{commentBody}` |
| 4 | Click "Save" | `POST /api/comments` answers 201 with `body` = `{commentBody}` and `article_id` = `"{articleId}"` (string — the page sends the id read from its URL; observed 2026-12-02, run 2 first run) (capture `{commentId}`); alert text = `{createdMessage}`. Failure states: alert "Comment was not created", or a non-201 response |
| 5 | Reload `/article.html?id={articleId}` | Comment card `{commentId}`: comment text = `{commentBody}`; author text = `{commentAuthor}` |

**Postconditions**

| State after the test | Cleanup | Scope |
|----------------------|---------|-------|
| `{commentId}` no longer exists (also when an assertion after step 4 fails) | `DELETE /api/comments/{commentId}` with `{user}`'s token, before the article | only the comment created by this TC |
| `{articleId}` no longer exists | `DELETE /api/articles/{articleId}` (fixture `createdArticle`) | only the article created by this TC |
| `{user}` no longer exists (after the worker's last test) | `DELETE /api/users/{userId}` (fixture `workerUser`) | only the identity of this worker |

**Risks / notes** — GAD refreshes the comment list *while* the POST is in flight
(`handleCommentCreate` calls `issueCommentPostRequest(data, issueGetRequest(article_id))`, so the
refresh starts immediately instead of after the response; page source observed 2026-12-02). The
list right after "Save" may or may not contain the new comment, so step 5 reloads the page before
reading it (product race, reported as an open question, not asserted). GAD renders an "Add Comment"
button both in the top menu and above the comments (`header.js` templates), so the locator must be
scoped (Gate L). Deleting a comment never cascades; the comment is removed before the article.

**Change log (M1 → M0 fixes, 2026-12-02)**

- Q5 — step 3 split into "Type" (step 3) and "Click Save" (step 4).
- Q6 — Save oracle is the exact alert text plus the 201 response body; failure states named.
- Q8 / Q13 — `{commentId}` captured from the Save response; the comment card is identified by it and
  cleanup references it by name.
- Risks — TBD-2 resolved from page source: list refresh races the POST → step 5 reloads.

**Change log (Gate A, 2026-12-02)**

- Q4 / Q6 — TBD-1 resolved by one read-only signed-in observation (user decision at Gate A): the
  author oracle is `{firstname} {lastname}`, not TC9's anonymous `{firstname} ****`.

**Change log (run 2 — automation, 2026-12-02)**

- Q6 — step 4 oracle: `article_id` is the string `"{articleId}"`. The first automated run showed the
  page sends the id it reads from its URL, so GAD stores a string (API-created comments store a number).
- Fixtures validated at Gate B: `signedInArticlePage` (UI login as `{user}`, R15 exception justified)
  and `cleanComments` (records every `POST /api/comments` 201 of the test page, deletes those ids).

**Automation handoff (M4)**

```yaml
tc: TC10
title: Add a comment to an article through the UI
spec: tests/ui/regression/comments/TC10-add-comment-through-ui.spec.ts
suite: regression
tags: ['@regression', '@mutates-data']
automation: automatable
fixtures:
  identity: workerUser                     # spec-data-standard M1 (reused from TC9)
  state: [createdArticle, cleanComments]   # article via API; comments created by the UI are
                                           # registered by id and deleted after use(), before the article
  page: signedInArticlePage                # UI login as workerUser, then opens /article.html?id={articleId}
data:
  - { name: user, class: transactional, source: factory }           # buildUser()
  - { name: articleTitle, class: transactional, source: factory }   # buildArticle()
  - { name: commentBody, class: transactional, source: factory }    # buildComment().body
  - { name: commentAuthor, class: reference, source: derived }      # {firstname} {lastname} of workerUser
  - { name: createdMessage, class: reference, source: dataset }     # "Comment was created"
captured: [commentId]
steps:
  - action: open /article.html?id={articleId}
    oracle: title = createdArticle.title; "Add Comment" button enabled
  - action: click "Add Comment"
    oracle: panel heading = "Add New Comment"; Comment field value = ""
  - action: type {commentBody} in the Comment field
    oracle: Comment field value = {commentBody}
  - action: click "Save"
    oracle: POST /api/comments → 201, body = {commentBody}, article_id = "{articleId}" (string) (capture {commentId});
            alert = "Comment was created"
    failure: alert "Comment was not created" or non-201
  - action: reload /article.html?id={articleId}
    oracle: card {commentId} — comment text = {commentBody}; author = {commentAuthor}
postconditions:
  - {commentId} deleted by id with workerUser's token (test teardown, also after a failed assertion)
  - createdArticle deleted by id (test teardown, after the comment)
  - workerUser deleted by id with its own token (worker teardown)
```
