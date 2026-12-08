# Step 50 — HW 2: analyze write session, tune chunk size, enable writes

Phase 4 (Fake device, write path, cache) · **Needs:** 49 + session 2 results · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/50-hw-analysis-write`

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
  `plan/50-hw-analysis-write`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
  Any git failure → *Open questions*, stop.
- **Start:** read `docs/plan-status.md`; *Needs* must be ticked, else stop. If the branch already
  exists, check it out and resume (`git log main..HEAD`).
- **Small context:** read only this file, "Read first" items and cited §s; read firmware with
  `grep -n` and line ranges, never whole files.
- **Commit per checkpoint:** one commit per item under *Commit checkpoints* (Conventional Commits); push every 2–3; after a restart resume at the first checkpoint not in `git log`; also commit after ~25–30K tokens read.
- **One purpose per commit:** content, source-doc fixes, status tick and CHANGELOG are separate commits. If hardware or firmware shows `docs/editing-capabilities.md` is wrong, fix it in its own commit and add a `Discrepancy:` line to the layout-doc section it concerns.
- **PR body:** checkpoints done n/N, contracts added, deviations, open questions, test commands + results.
- **Hardware precondition:** requires session 2 logs and report in `docs/hardware-sessions/reports/` (from step 49's panel). If missing, stop and report `awaiting hardware session` in *Open questions*; never assume access to the unit.
- No new dependencies or Actions (dev-deps: Vite, TypeScript, Vitest only); never edit `LICENSE`.
- Tag device facts `hw`/`src`/`doc`; hardware beats firmware beats docs; log discrepancies in the layout doc.
- Do not do other steps. If blocked → *Open questions* in `docs/plan-status.md`, stop.
- **Done =** `tsc --noEmit` + Vitest green (once steps 11–13 exist), Markdown lint clean, step ticked in
  `docs/plan-status.md`, new signatures under *Contracts*; README/CONTRIBUTING/AGENTS.md/CHANGELOG
  updated if commands or behavior changed.

---

## Read first

- Session 2 results in `docs/hardware-sessions/reports/`; layout Section 4.2 (limits, chunk size)
- `docs/hardware-validation.md` (items 2–4); `WRITE_VERIFIED_ON_HARDWARE` in `src/sync/`

## Do

1. Analyze the logs: ack latency distribution per write size, error-40 behavior, whether any write failed or
   needed a retry.
2. Set the **ack timeout** (at least 3× the observed maximum) and the **default chunk size** (the largest size
   with zero failures, with a safety margin); record the evidence in layout Section 4.2 and tag it `hw`. Fix any
   disagreement with the layout doc in its own commit with a `Discrepancy:` line.
3. Add the session-2 logs as `ReplayTransport` golden tests, and update `FakeTransport` write behavior to match.
4. If every check passed: set `WRITE_VERIFIED_ON_HARDWARE = true`, drop the unverified badge condition, mark matrix
   items 2–4 `verified hw`, and record **gate G2** in `docs/plan-status.md`. If not: leave it false and list the
   failures in *Open questions*.

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. Analysis note (docs) with latency table
2. Chunk size/timeout constants + layout doc `hw` tags
3. Golden replay tests + Fake alignment
4. Flag flip, matrix, gate G2

## Acceptance

Constants backed by logged evidence; golden tests green; G2 recorded or failures documented.

PR title: `feat: enable hardware-verified writes (G2)`
