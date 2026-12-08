# Step 44 — Conformance runner (read-only, real device)

Phase 4 (Fake device, write path, cache) · **Needs:** 43, 21 · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/44-conformance-runner`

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
  `plan/44-conformance-runner`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
  Any git failure → *Open questions*, stop.
- **Start:** read `docs/plan-status.md`; *Needs* must be ticked, else stop. If the branch already
  exists, check it out and resume (`git log main..HEAD`).
- **Small context:** read only this file, "Read first" items and cited §s; read firmware with
  `grep -n` and line ranges, never whole files.
- **Commit per checkpoint:** one commit per item under *Commit checkpoints* (Conventional Commits); push every 2–3; after a restart resume at the first checkpoint not in `git log`; also commit after ~25–30K tokens read.
- **One purpose per commit:** content, source-doc fixes, status tick and CHANGELOG are separate commits. If hardware or firmware shows `docs/editing-capabilities.md` is wrong, fix it in its own commit and add a `Discrepancy:` line to the layout-doc section it concerns.
- **PR body:** checkpoints done n/N, contracts added, deviations, open questions, test commands + results.
- No new dependencies or Actions (dev-deps: Vite, TypeScript, Vitest only); never edit `LICENSE`.
- Tag device facts `hw`/`src`/`doc`; hardware beats firmware beats docs; log discrepancies in the layout doc.
- Do not do other steps. If blocked → *Open questions* in `docs/plan-status.md`, stop.
- **Done =** `tsc --noEmit` + Vitest green (once steps 11–13 exist), Markdown lint clean, step ticked in
  `docs/plan-status.md`, new signatures under *Contracts*; README/CONTRIBUTING/AGENTS.md/CHANGELOG
  updated if commands or behavior changed.

---

## Read first

- `test/contract/` (read-only part); Contracts for `WebMidiTransport`, `recordTransport`, capture page

## Do

Add a **Run conformance (read-only)** button to the capture page that runs the contract suite's read-only part
against the selected transport (the real device) and produces:

- `conformance-<label>.json`: per check pass/fail, observed reply bytes, and timing (min/median/max ms).
- A `.log` of the whole session.
- Checks: probe; reads of 1, 30, 1024 and 8192 bytes; repeated reads equal; a read with a **non-matching unit ID**
  gets no reply within the timeout (skip if MP2 is 0). **No write messages and no out-of-range addresses.**
- Add `docs/hardware-sessions/session-1b-conformance.md`: how the maintainer runs it and commits the report to
  `docs/hardware-sessions/reports/`.

## Tests

Run the button's logic against `FakeTransport` (all pass) and a deliberately broken Fake (reports the failure).

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. Runner logic against `FakeTransport` + tests
2. Report JSON + timing stats
3. Capture-page button + no-write assertion
4. `session-1b-conformance.md` runbook

## Acceptance

Report format documented; the runner cannot send a write message (assert in a test).

PR title: `feat: read-only conformance runner for real hardware`
