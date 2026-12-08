# Step 04 — Layout B2: P20/P21/P22/P30 encodings

Phase 0 (Layout spike) · **Needs:** 2 · Index: [`00-index.md`](00-index.md)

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
  `plan/<NN>-<slug>`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
  Any git failure → *Open questions*, stop.
- **Start:** read `docs/plan-status.md`; *Needs* must be ticked, else stop. If the branch already
  exists, check it out and resume (`git log main..HEAD`).
- **Small context:** read only this file, "Read first" items and cited §s; read firmware with
  `grep -n` and line ranges, never whole files.
- No new dependencies or Actions (dev-deps: Vite, TypeScript, Vitest only); never edit `LICENSE`.
- Tag device facts `hw`/`src`/`doc`; hardware beats firmware beats docs; log discrepancies in the layout doc.
- Do not do other steps. If blocked → *Open questions* in `docs/plan-status.md`, stop.
- **Done =** `tsc --noEmit` + Vitest green (once steps 11–13 exist), Markdown lint clean, step ticked in
  `docs/plan-status.md`, new signatures under *Contracts*; README/CONTRIBUTING/AGENTS.md/CHANGELOG
  updated if commands or behavior changed.

---

## Read first

- `docs/memory-layout.md` Section 1 only
- `docs/editing-capabilities.md` §4.1 (P20, P21, P22, P30)
- Firmware source: load/store of those parameters

## Do

Append **Section 2.2: Simple Setup-parameter encodings**. For each, give stored range, panel range,
conversion both ways, tag and firmware ref, and a 3-value round-trip row (min, max, interior):

- **P20** raw (no transform) and **P22** raw — confirm from firmware, do not assume.
- **P21** latch source: stored 0–3 (document the panel↔stored mapping exactly).
- **P30**: stored value is panel + 1 (document range and edge values).

## Acceptance

Four parameters covered with round-trip rows; any difference from `editing-capabilities.md` goes in
the discrepancy notes at the end of the section (consolidated in step 28).

PR title: `docs: memory layout — P20/P21/P22/P30 encodings`
