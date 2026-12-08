# Step 26 — Fixtures A: firmware factory image + hardware capture catalog

Phase 2 (Wire format + hardware contact) · **Needs:** 25 · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/26-fixtures-factory`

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
  `plan/26-fixtures-factory`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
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

- `docs/memory-layout.md` Sections 1, 2.4, 3.1, 4.1–4.2
- `docs/editing-capabilities.md` §2.4 (factory defaults)

## Do

Add a **dependency-free generator script** under `tools/` (plain Node ESM, no npm deps) and produce
into `test/fixtures/`:

1. `factory-image.bin` — factory Setup memory (8192 bytes) built from **firmware source** per the
   layout doc; **not** a hardware capture.
2. `factory-image.syx` — the matching bulk dump with correct checksum (Sections 3.1, 4.2).
3. `test/fixtures/README.md` — provenance, firmware commit SHA, how each file is built, and a table of
   **expected key values** for the factory image (e.g. "Setup 1 item 1 = Instrument 1", a tempo
   stored/panel pair) verified by hand against Sections 1–2. Mark "not a hardware capture".

Also catalog the `test/fixtures/hw/` captures from session 1 in the README (provenance `hw`, unit software version; they hold the unit's current data, not factory data). The second vector comes in step 27.

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. Generator skeleton: builds an empty 8192-byte image and writes output files
2. Master and Setup records emitted from the layout doc
3. Instrument and list records emitted with factory values
4. `.syx` output, `.bin`/`.syx` committed, README expected-values table

## Acceptance

Re-running the script reproduces both files byte-for-byte; the `.bin` is exactly 8192 bytes; the
expected-values table is verified (state how).

PR title: `test: add firmware-derived factory fixture`
