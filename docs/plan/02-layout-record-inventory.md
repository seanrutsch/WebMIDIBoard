# Step 02 — Layout A: record inventory and offsets

Phase 0 (Layout spike) · **Needs:** — · Index: [`00-index.md`](00-index.md)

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

> **Already completed** in the repository. Kept for reference; do not re-run if ticked in
> `docs/plan-status.md`.

## Read first

- `docs/editing-capabilities.md` §2.1, §2.5
- Firmware source, e.g. `../MIDIBoard_Source/MB_STORAGE.A` (and anything it references for layout)

## Do

Create `docs/memory-layout.md` with a header (firmware commit SHA, `hw`/`src`/`doc` tag legend) and
**Section 1: Region and records**. The doc gives counts and record *sizes* (99 Setups; 89
Instruments/bank × 48 params; 10 lists/bank × 30 params or 27 arp-note fields; 2 Master Params;
8192-byte region at `$2000`–`$3FFF`) but **not offsets**. Derive from firmware and document:

- Exact start offset and size of each record type: Master Params, Setups, Instruments, MIDI lists,
  arpeggiator-note lists.
- Bank layout (how a bank + number maps to an offset); reserved, padding or unused bytes.
- How a Setup's item reference encodes bank, number, and the `A` auxiliary flag.
- A formula per record type (index → byte offset) with **worked examples** (Setup 1, Setup 99,
  Instrument 1, Instrument 89, list 1) giving absolute offsets.
- A table of facts: item, offset, size, tag, firmware ref (file + label).

Do **not** cover encodings, checksum, or SysEx framing — later steps own those.

## Acceptance

Offsets for every record type with formulas and worked examples; sizes sum consistently to 8192
(state the arithmetic, including unused bytes); every row tagged.

PR title: `docs: memory layout — record inventory and offsets`
