# Step 49 — Write-test panel and HW session 2 runbook

Phase 4 (Fake device, write path, cache) · **Needs:** 48, 30 · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/49-write-test-panel`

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
  `plan/49-write-test-panel`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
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

- Layout Section 1 (Setup record offsets) and Section 4.2; `docs/hardware-validation.md` (items 2–4)
- Contracts for `writeRegions`, capture page, `recordTransport`

## Do

Add a **write-test panel** to the capture page (dev-only, behind the unverified-writes flag) and the runbook:

1. Panel: forces a full **backup read** (downloaded to the maintainer, gitignored `backups/`); then writes a known
   pattern to a **scratch Setup slot only** (default Setup 99; the region is bounds-checked in code and refuses
   Master, Instrument, list or any other offset); reads it back and compares; restores the original bytes and
   verifies. Records everything in the session log.
2. **Timing experiments:** writes of 1, 16, 64 and 256 bytes to the scratch slot, with per-message ack latency;
   **protect-on attempt** (expects error 40, recorded) — the maintainer toggles the switch as prompted.
3. `docs/hardware-sessions/session-2-write.md`: the maintainer's procedure and what to commit to
   `docs/hardware-sessions/reports/`.

## Tests (FakeTransport)

The panel logic refuses out-of-bounds regions; round trip passes; restore runs even when the verify step fails.

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. Region guard (scratch Setup only) + tests
2. Backup → write → verify → restore flow + tests
3. Timing experiments + protect-on attempt
4. Panel UI
5. `session-2-write.md` runbook

## Acceptance

The panel cannot write outside the scratch Setup region (assert in a test); runbook complete.

PR title: `feat: scratch-slot write-test panel and session 2 runbook`
