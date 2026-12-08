# Step 54 — HW 3: analyze bulk-write and factory-restore session

Phase 4 (Fake device, write path, cache) · **Needs:** 53 + session 3 results · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/54-hw-analysis-restore`

> Do **only this step**. Steps are sized for a ~60K-token context.

## Context

WebMIDIBoard: a **local-only** (`localhost`) TypeScript + Vite + Vitest browser editor for the Kurzweil
MIDIBOARD over WebMIDI SysEx; vanilla DOM, zero runtime deps, GPL v3. Device facts:
`docs/editing-capabilities.md` (§x.y); byte layout: `docs/memory-layout.md`. **A MIDIBOARD unit is
available to the maintainer, not to you**: steps marked HW need the maintainer to run a session and
commit captures; evidence precedence is `hw` > `src` > `doc`. Writes stay flagged "unverified" until step 50.
Phases: 0 layout spike (1–10) · 1 toolchain (11–14) · 2 wire format + hardware contact (15–30) · 3 domain core (31–42) · 4 fake device, write path, cache (43–54) · 5 ui (55–67) · 6 optional follow-ups (68–73). Full list, contracts, gates: index.

## Rules

- **Workspace:** sibling `git clone`s of `seanrutsch/WebMIDIBoard` (the only repo you change) and
  `seanrutsch/MIDIBoard_Source` (read-only firmware; never modify or commit) from
  `https://github.com/seanrutsch/<repo>.git`; `git pull` first; run commands in `WebMIDIBoard`. Branch
  `plan/54-hw-analysis-restore`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
  Any git failure → *Open questions*, stop.
- **Start:** read `docs/plan-status.md`; *Needs* must be ticked, else stop. If the branch already
  exists, check it out and resume (`git log main..HEAD`).
- **Small context:** read only this file, "Read first" items and cited §s; read firmware with
  `grep -n` and line ranges, never whole files.
- **Commit per checkpoint:** one commit per item under *Commit checkpoints* (Conventional Commits); push every 2–3; after a restart resume at the first checkpoint not in `git log`; also commit after ~25–30K tokens read.
- **One purpose per commit:** content, source-doc fixes, status tick and CHANGELOG are separate commits. If hardware or firmware shows `docs/editing-capabilities.md` is wrong, fix it in its own commit and add a `Discrepancy:` line to the layout-doc section it concerns.
- **PR body:** checkpoints done n/N, contracts added, deviations, open questions, test commands + results.
- **Hardware precondition:** requires session 3 logs and report in `docs/hardware-sessions/reports/` (from step 53's runbook). If missing, stop and report `awaiting hardware session` in *Open questions*; never assume access to the unit.
- No new dependencies or Actions (dev-deps: Vite, TypeScript, Vitest only); never edit `LICENSE`.
- Tag device facts `hw`/`src`/`doc`; hardware beats firmware beats docs; log discrepancies in the layout doc.
- Do not do other steps. If blocked → *Open questions* in `docs/plan-status.md`, stop.
- **Done =** `tsc --noEmit` + Vitest green (once steps 11–13 exist), Markdown lint clean, step ticked in
  `docs/plan-status.md`, new signatures under *Contracts*; README/CONTRIBUTING/AGENTS.md/CHANGELOG
  updated if commands or behavior changed.

---

## Read first

- Session 3 results in `docs/hardware-sessions/reports/`; `docs/hardware-validation.md` (item 6)
- Contracts for factory restore and `writeRegions`

## Do

Analyze the destructive session (full-image write of `vector-2`, restore of the maintainer's backup, factory
restore, restore again):

1. Confirm each stage's verify-after-write passed and the final memory equals the pre-session backup byte for byte.
2. Record observations (duration of a full write, any retries) in layout Section 4.2 as `hw`; fix discrepancies in
   their own commits.
3. Add the logs as `ReplayTransport` golden tests; mark matrix item 6 `verified hw`; record **gate G3** in
   `docs/plan-status.md`. If any stage failed, document it in *Open questions* and do not record G3.

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. Analysis note (docs)
2. Layout `hw` tags + discrepancy fixes
3. Golden replay tests
4. Matrix item 6 + gate G3

## Acceptance

G3 recorded with evidence, or failures documented; golden tests green.

PR title: `test: record bulk-write and factory-restore hardware session (G3)`
