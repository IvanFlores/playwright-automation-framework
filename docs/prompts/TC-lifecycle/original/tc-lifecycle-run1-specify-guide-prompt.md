# Guide Prompt 1 — TC Lifecycle: Specify (run 1 of 2\)

**Purpose:** produce automation-ready test case specifications with `spec-requirements-standard`, in **Create** mode (new TCs from a requirement) or **Improve** mode (refine an existing TC), and generate the evidence for the exercise.

**Output consumed by:** [Guide Prompt 2 — Automate](http://tc-lifecycle-run2-automate-guide-prompt.md) (the M4 handoff block is its contract).

## How to use

1. Copy the prompt below and replace every `<placeholder>`.  
2. Choose one mode: `Create` or `Improve`.  
3. Run it with your AI agent. It stops at Gate A if a TC is not Ready or not automatable.  
4. Attach the generated evidence folder: `run1-specify.md` and `raw/`.

| Placeholder | Example |
| :---- | :---- |
| `<site>` | `demoqa` |
| `<BASE_URL env var>` | `BASE_URL` |
| `<feature>` | `book-store-crud` |
| `<Create | Improve>` | `Improve` |
| `<TC{N}, …>` / `<n>` | `TC01` / `3` |
| `<chromium | …>` | `chromium` |
| `<REQ-ID>` | `REQ-BS-REG` |
| `<tc-or-feature>` | `tc01-register` |

---

## Prompt

````markdown
You are a Senior QA Strategist. This is run 1 of 2 of the TC automation workflow: produce
automation-ready test case specifications following `spec-requirements-standard`, and report
how the workflow and the skill performed.

## Context
- Read CLAUDE.md first. Site: `<site>`. Base URL from `<BASE_URL env var>`.
- TC file: `docs/test-cases/<site>/<feature>-test-cases.md`
- Mode: `<Create | Improve>`
  - Create: write new TCs from the requirement (max `<n>` TCs)
  - Improve: refine existing TC(s): `<TC{N}, …>`
- Browsers: `<chromium | firefox | webkit>`
- Requirement: REQ-ID `<REQ-ID>`
"""
<user story + acceptance criteria + business rules>
— or: "No formal requirement. Derive the AC from the TC intent and read-only observation,
labelled [DERIVED]."
"""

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

## Stage → skill map
| Stage | Create mode | Improve mode | Exit criterion |
|---|---|---|---|
| 1a | `spec-requirements-standard` M1 Write (+ M3 within the max) | M0 Assess (baseline) | TCs written / baseline score with failed Q-rules |
| 1b | M0 Assess | M2 Refine (+ Change log) | every failed Q-rule fixed |
| 1c | M4 Handoff | M4 Handoff | Ready (≥ 90, no TBD), handoff appended |
| 1d Feasibility | read-only check that each critical step of the objective can be automated (bot protection, iframes, third-party widgets, file downloads) | same | automation decision per TC: Automatable · Partial (workaround) · Manual, with evidence |

## Gates — stop and wait for me
- Gate A (after 1d): any TC not Ready, or the objective's critical step not automatable →
  list the TBDs / blockers and the proposed automation decision, then stop.

## Run rules
- Improve: keep TC IDs and intent; propose splits in chat only; deprecate rather than delete.
- Create: next free `TC{N}`; variants that differ only in data become one data-driven TC.
- Handoff fixture names are proposals; they are validated in run 2 (Gate B).
- Write only the target TC sections and the evidence report. No code, no commits.
- Edit Markdown with an edit tool, not shell heredocs (backticks get interpreted).

## Final deliverable
Create the evidence folder `docs/course/evidence/<yyyy-mm-dd>-<tc-or-feature>/` and write:

- `raw/` — raw outputs, copied verbatim, never retyped:
  - `raw/spec-requirements-m0-before.txt` — M0 assessment output before changes (Improve)
  - `raw/spec-requirements-m0-after.txt` — M0 assessment output after M2/M1
  - `raw/feasibility.txt` — what was observed for each critical step (source + date)
- `run1-specify.md` with these sections, each pointing to its raw file:
  1. **Execution trace** — Stage | Skill + mode | Status | Input consumed | Key output/decision
  2. **Requirement gaps** — derived ACs, contradictions between the TC and the product, assumptions
  3. **Assessment** — score and grade per TC (`before → after`); failed Q-rules with a
     one-line reason; Change log → `raw/spec-requirements-m0-*.txt`
  4. **Feasibility & automation decision** — per TC → `raw/feasibility.txt`
  5. **Handoff** — M4 block per Ready TC; blocking TBDs for the rest
  6. **Missing variants** — info only (unless Create with M3)
  7. **Skill feedback** — triggered correctly? output in the expected format? ambiguous
     rules? conflicts? manual intervention? proposed skill change
  8. **Open questions** — numbered

Summarise the report in chat. Stop here. Do not start automation.
````