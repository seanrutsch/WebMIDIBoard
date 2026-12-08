# Step 10 — Layout D2: bulk dump, addressing, limits, chunk size

Phase 0 (Layout spike) · **Needs:** 9 · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/10-layout-sysex-dump-limits`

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
  `plan/10-layout-sysex-dump-limits`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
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

- `docs/memory-layout.md` Sections 3.1 and 4.1
- `docs/editing-capabilities.md` §6.4
- Firmware source: dump routines and MIDI input buffer code

## Do

Append **Section 4.2: Bulk dump, addressing, limits**:

- The **bulk dump** message layout with a hex example (use a tiny region).
- **Address encoding:** 16-bit address + count; valid range `$2000`–`$3FFF`; clamping behavior;
  nibble packing (2 data bytes per memory byte, MSB first).
- **Limits:** maximum message size (single message legal up to 65,535 bytes per §6.4); any
  **receive-buffer limit** visible in firmware; **ack timing** (~0.2 s after Setup-memory writes,
  immediately elsewhere).
- A recommended **default write chunk size** with the firmware evidence it rests on, noting it is to
  be tuned on hardware (gate G2).
- Tag and firmware ref for each item.

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. Bulk dump layout + hex example
2. Address encoding, clamping, nibble packing
3. Size limits, buffer limits, ack timing
4. Chunk-size recommendation with evidence

## Acceptance

The dump layout has an example; the chunk-size recommendation cites its evidence; nothing is untagged.

PR title: `docs: memory layout — bulk dump, addressing, limits`
