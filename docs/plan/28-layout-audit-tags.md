# Step 28 — Layout audit A: tags and discrepancy log

Phase 2 (Wire format + hardware contact) · **Needs:** 27 · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/28-layout-audit-tags`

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
  `plan/28-layout-audit-tags`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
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

- `docs/memory-layout.md`: **headings only** (`grep -n '^#' docs/memory-layout.md`); read tables one section at a
  time, only when fixing that section
- `test/fixtures/README.md` (skim)

## Do

Audit the layout doc with a **script, not by reading it whole**, then add **Section 5.1: Evidence audit and
discrepancy log**.

1. Create `tools/check-layout.mjs` (plain Node ESM, no dependencies; adapt to the doc's actual table
   headers). `node tools/check-layout.mjs [--section N] [--doc-only]` parses the Markdown tables and reports:
   (a) fact rows missing a tag (`hw`/`src`/`doc`) or a firmware ref; (b) parameter ids in the Section 2.4
   consolidated tables that do not appear exactly once; (c) with `--doc-only`, rows whose only tag is `doc`.
   Exit non-zero on (a) or (b). Add a small test on a sample table.
2. Run it per section; fix gaps **in place**, one commit per section (checkpoints below).
3. **Discrepancy log** (new Section 5.1): table of item, firmware says, doc says, resolution (hardware, then firmware, then docs),
   and which doc needs correcting. Gather entries with `grep -n 'Discrepancy:' docs/memory-layout.md` and
   include the corrections already applied in step 06: Setup P29 shift limit `1–88`, Instrument destination
   values capped at `125`, Instrument P47 fixed velocity `1–127` (cite the step 06 commit).

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. `tools/check-layout.mjs` skeleton + sample-input test
2. Run script; fix Section 1 gaps
3. Fix Section 2.x gaps
4. Fix Sections 3 and 4 gaps
5. Discrepancy log table from `Discrepancy:` lines (incl. step 06's three doc corrections)

## Acceptance

The script exits 0; the discrepancy log lists every `Discrepancy:` line and the three step 06 corrections.

PR title: `docs: memory layout — evidence audit and discrepancy log`
