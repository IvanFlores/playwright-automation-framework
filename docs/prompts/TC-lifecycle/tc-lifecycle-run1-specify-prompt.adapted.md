# Adapted Prompt 1 — TC Lifecycle: Specify (TC10, Create mode)

**Base prompt (unchanged copy):** [`original/tc-lifecycle-run1-specify-guide-prompt.md`](original/tc-lifecycle-run1-specify-guide-prompt.md)
**Run on:** 2026-12-02 · **Evidence:** [`docs/course/evidence/2026-12-02-tc10-add-comment/run1-specify.md`](../../course/evidence/2026-12-02-tc10-add-comment/run1-specify.md)

| # | Adaptation | Why |
|---|---|---|
| 1 | Placeholders filled for GAD / comments / Create / TC10 | Exercise target |
| 2 | "Read CLAUDE.md first" → read `README.md` + the skill's *Project Context* | The repo has no CLAUDE.md; README and the skills hold the project rules |
| 3 | TC file is `docs/test-cases/gad/comments-test-cases.md` (`<site>` = `gad`, `<feature>` = `comments`) | Matches the existing feature file that already holds TC9 |
| 4 | Requirement is `[DERIVED]` from read-only observation | GAD has no formal requirement for adding comments |

---

````markdown
You are a Senior QA Strategist. This is run 1 of 2 of the TC automation workflow: produce
automation-ready test case specifications following `spec-requirements-standard`, and report
how the workflow and the skill performed.

## Context
- Read README.md and the Project Context of `spec-requirements-standard` first (no CLAUDE.md in
  this repo). Site: `gad`. Base URL from `BASE_URL` (`Env.baseUrl`).
- TC file: `docs/test-cases/gad/comments-test-cases.md`
- Mode: `Create`
  - Create: write new TCs from the requirement (max `1` TC) → next free ID `TC10`
- Browsers: `chromium`
- Requirement: REQ-ID `GAD-COM-ADD`
"""
No formal requirement. Derive the AC from the TC intent and read-only observation,
labelled [DERIVED].
TC intent: a signed-in user adds a comment to an article through the article page UI, and the
comment is shown under the article with its exact text and author.
"""

## Shared constraints (identical in run 1 and run 2)
1. The TC objective decides between valid options; skills define how to implement them.
   Report any conflict between skills, this prompt or README/skills; never resolve it silently.
2. Scope is the target TC(s) only. Do not add, renumber, edit or automate any other TC.
3. Never invent an oracle. Unknown values → `TBD: <question>`. The live site may be observed
   read-only (browser, page source, public GET endpoints); confirmed values are marked
   `observed <date>`. Never create accounts or submit forms while observing.
4. Hard limits: never solve, bypass, stub or disable a CAPTCHA or other bot protection.
   If the TC objective cannot be met within them, stop and ask.
5. Anything assumed is labelled `[ASSUMPTION]` and listed as an open question.

## Stage → skill map
| Stage | Create mode | Exit criterion |
|---|---|---|
| 1a | `spec-requirements-standard` M1 Write (M3 not requested) | TC written |
| 1b | M0 Assess | baseline score with failed Q-rules; fix them |
| 1c | M4 Handoff | Ready (≥ 90, no TBD), handoff appended |
| 1d Feasibility | read-only check that each critical step can be automated | Automatable · Partial · Manual, with evidence |

## Gates — stop and wait for me
- Gate A (after 1d): any TC not Ready, or the objective's critical step not automatable →
  list the TBDs / blockers and the proposed automation decision, then stop.

## Run rules
- Create: next free `TC{N}`; variants that differ only in data become one data-driven TC.
- Handoff fixture names are proposals; they are validated in run 2 (Gate B).
- Write only the target TC sections and the evidence report. No code, no commits.
- Edit Markdown with an edit tool, not shell heredocs.

## Final deliverable
Evidence folder `docs/course/evidence/2026-12-02-tc10-add-comment/`:
- `raw/spec-requirements-m0-before.txt` (M0 on the M1 draft) · `raw/spec-requirements-m0-after.txt`
  · `raw/feasibility.txt`
- `run1-specify.md` sections 1–8 as in the base prompt.

Summarise the report in chat. Stop here. Do not start automation.
````
