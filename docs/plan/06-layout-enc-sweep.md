# Step 06 — Layout B4: firmware sweep and round-trip table

Phase 0 (Layout spike) · **Needs:** 3, 4, 5 · Index: [`00-index.md`](00-index.md)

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

- `docs/memory-layout.md`: Section 1 and the **headings and tables** of 2.1–2.3 (not the prose)
- Firmware source in `../MIDIBoard_Source`: read with `grep -n` and line ranges (`sed -n 'a,bp'`),
  **never whole files**

## Working method (read before starting)

This step is long-running and context will fill up. Work in **small batches and commit after each
one** so progress survives context compaction or a restart:

- **Commit after every batch** (Conventional Commits, e.g. `docs(layout): sweep batch 2`) and
  `git push` at least every 2–3 commits. Never carry more than one batch of uncommitted work.
- Section 2.4's **Sweep log** table (below) is your progress tracker. Before doing anything, check it
  and `git log --oneline -10`: **resume at the first `todo` row**; do not redo `done` rows.
- If you have read roughly 25–30K tokens of firmware since your last commit, commit and push now.
- If you must stop early, set the PR as draft/report the branch, and add one line to *Open questions*
  saying which log row is next.

## Do

Append **Section 2.4: Sweep and consolidated table** to `docs/memory-layout.md`, in four passes.

### Pass A — build the work queue (then commit)

1. List the firmware routines that load or store parameters: `grep -n` for the storage/parameter
   files named in Section 1 (e.g. `MB_STORAGE.A` and the files it calls), covering Setup, Instrument,
   Master and list records.
2. Create the **Sweep log** table: `| # | routine / file:lines | records touched | status |` with one
   row per routine, all `todo`. Group rows into batches of **≤3 routines**.
3. Commit: `docs(layout): sweep work queue`.

### Pass B — examine routines (one batch per commit)

For each routine in the batch: look for arithmetic, shifts, masks, lookup tables, nibble packing, or
clamping applied on load/store. Then:

- Mark the row `done` with: `none` or a short note, plus the transform found if any.
- A transform **not already** in 2.1–2.3 gets its own subsection (`2.4.n`): affected ids, stored vs
  panel range, both-direction pseudo-code, 3-value round-trip row, tag and firmware ref.
- Commit after the batch: `docs(layout): sweep batch N`.

### Pass C — consolidated encoding table (one group per commit)

Add the table: `parameter id | encoding (raw / offset / scaled / other) | defined in`, filling it in
three commits: **Setup P1–P30**, **Instrument (all 48)**, **Master and list fields**. Parameters not
mentioned in 2.1–2.4 are `raw` — confirm each against the Sweep log, do not assume.

### Pass D — master round-trip index (then final commit)

Add an index pointing to every round-trip table in 2.1–2.4. Run the checks below and fix gaps.
Commit: `docs(layout): encoding sweep complete`.

## Acceptance

- Every Sweep log row is `done`.
- Every parameter id (Setup, Instrument, Master, list fields) appears **exactly once** in the
  consolidated table.
- No undocumented transform remains in the examined routines; the log shows which routines were
  examined.
- Work is pushed in several small commits (not one large commit).

PR title: `docs: memory layout — encoding sweep and consolidated table`
