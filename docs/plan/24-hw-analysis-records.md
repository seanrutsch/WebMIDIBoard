# Step 24 — HW 1B: verify record layout on hardware

Phase 2 (Wire format + hardware contact) · **Needs:** 23 · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/24-hw-analysis-records`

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
  `plan/24-hw-analysis-records`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
  Any git failure → *Open questions*, stop.
- **Start:** read `docs/plan-status.md`; *Needs* must be ticked, else stop. If the branch already
  exists, check it out and resume (`git log main..HEAD`).
- **Small context:** read only this file, "Read first" items and cited §s; read firmware with
  `grep -n` and line ranges, never whole files.
- **Commit per checkpoint:** one commit per item under *Commit checkpoints* (Conventional Commits); push every 2–3; after a restart resume at the first checkpoint not in `git log`; also commit after ~25–30K tokens read.
- **One purpose per commit:** content, source-doc fixes, status tick and CHANGELOG are separate commits. If hardware or firmware shows `docs/editing-capabilities.md` is wrong, fix it in its own commit and add a `Discrepancy:` line to the layout-doc section it concerns.
- **PR body:** checkpoints done n/N, contracts added, deviations, open questions, test commands + results.
- **Hardware precondition:** requires the differential captures from session 1 in `test/fixtures/hw/`. If missing, stop and report `awaiting hardware session` in *Open questions*; never assume access to the unit.
- No new dependencies or Actions (dev-deps: Vite, TypeScript, Vitest only); never edit `LICENSE`.
- Tag device facts `hw`/`src`/`doc`; hardware beats firmware beats docs; log discrepancies in the layout doc.
- Do not do other steps. If blocked → *Open questions* in `docs/plan-status.md`, stop.
- **Done =** `tsc --noEmit` + Vitest green (once steps 11–13 exist), Markdown lint clean, step ticked in
  `docs/plan-status.md`, new signatures under *Contracts*; README/CONTRIBUTING/AGENTS.md/CHANGELOG
  updated if commands or behavior changed.

---

## Read first

- Layout Section 1 (offset tables) and `docs/hardware-sessions/session-1-manifest.md`
- `docs/hardware-sessions/panel-truth.md`

## Do

Verify the **record layout** against the differential captures:

1. Write `tools/diff-captures.mjs` (plain Node ESM, no dependencies): given a baseline `.bin` and a labelled
   capture, print the changed byte offsets and values; with `--manifest`, check them against the manifest's
   expected offsets.
2. Process by record type — Master, Setup (incl. item references), Instrument, MIDI list, arp-note list — one
   commit per type. A confirmed offset/size/bank rule becomes `hw` in Section 1; the baseline must also match
   `panel-truth.md`.
3. A mismatch means the layout doc is wrong: fix it **in its own commit** with a `Discrepancy:` line, then
   re-check dependent rows.

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. `tools/diff-captures.mjs` + test
2. Setup and Master records verified
3. Instrument records verified
4. List records verified; fixes (own commits)

## Acceptance

Every record type in Section 1 is `hw` or listed as unverified with the reason (e.g. capture missing); the
diff script exits 0 for all manifest rows covering record offsets.

PR title: `docs: memory layout — hardware verification of record layout`
