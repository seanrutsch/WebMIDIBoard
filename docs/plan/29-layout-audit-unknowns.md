# Step 29 — Layout audit B: unknowns, doc-only list, self-test

Phase 2 (Wire format + hardware contact) · **Needs:** 28 · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/29-layout-audit-unknowns`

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
  `plan/29-layout-audit-unknowns`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
  Any git failure → *Open questions*, stop.
- **Start:** read `docs/plan-status.md`; *Needs* must be ticked, else stop. If the branch already
  exists, check it out and resume (`git log main..HEAD`).
- **Small context:** read only this file, "Read first" items and cited §s; read firmware with
  `grep -n` and line ranges, never whole files.
- **Commit per checkpoint:** one commit per item under *Commit checkpoints* (Conventional Commits); push every 2–3; after a restart resume at the first checkpoint not in `git log`; also commit after ~25–30K tokens read.
- **One purpose per commit:** content, source-doc fixes, status tick and CHANGELOG are separate commits. If hardware or firmware shows `docs/editing-capabilities.md` is wrong, fix it in its own commit and add a `Discrepancy:` line to the layout-doc section it concerns.
- **PR body:** checkpoints done n/N, contracts added, deviations, open questions, test commands + results.
- **Layout doc is large:** find sections with `grep -n '^#' docs/memory-layout.md`, read by line range, append with `cat >>`; run `git pull --rebase origin main` before the PR (parallel steps append too; keep both sections on conflict).
- No new dependencies or Actions (dev-deps: Vite, TypeScript, Vitest only); never edit `LICENSE`.
- Tag device facts `hw`/`src`/`doc`; hardware beats firmware beats docs; log discrepancies in the layout doc.
- Do not do other steps. If blocked → *Open questions* in `docs/plan-status.md`, stop.
- **Done =** `tsc --noEmit` + Vitest green (once steps 11–13 exist), Markdown lint clean, step ticked in
  `docs/plan-status.md`, new signatures under *Contracts*; README/CONTRIBUTING/AGENTS.md/CHANGELOG
  updated if commands or behavior changed.

---

## Read first

- `docs/memory-layout.md` Section 5.1 and `tools/check-layout.mjs` usage; read other sections only by line range

## Do

Append **Section 5.2** and finish the doc:

- **Unknowns list:** anything not determined, and what would settle it (hardware or another source).
- **`doc`-only list:** generate with `node tools/check-layout.mjs --doc-only` and paste the result (feeds step 30).
- A **table of contents** at the top (from `grep -n '^#'`).
- **Self-test:** pick 5 facts at random (at least one per Section 1–4), re-verify each against firmware, and
  record fact, result, date.

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. Unknowns list
2. `doc`-only list via the script
3. Table of contents
4. Self-test of 5 facts, recorded

## Acceptance (exit criteria for the whole spike)

A coding agent can implement `src/schema`, `src/memory` and `src/sysex` from the layout doc and fixtures
alone; unknowns and `doc`-only lists exist; the self-test is recorded.

PR title: `docs: memory layout — unknowns, doc-only list, self-test`
