# Step 23 — HW 1A: verify framing, checksum, versions on hardware

Phase 2 (Wire format + hardware contact) · **Needs:** 22 + session 1 captures · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/23-hw-analysis-framing`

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
  `plan/23-hw-analysis-framing`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
  Any git failure → *Open questions*, stop.
- **Start:** read `docs/plan-status.md`; *Needs* must be ticked, else stop. If the branch already
  exists, check it out and resume (`git log main..HEAD`).
- **Small context:** read only this file, "Read first" items and cited §s; read firmware with
  `grep -n` and line ranges, never whole files.
- **Commit per checkpoint:** one commit per item under *Commit checkpoints* (Conventional Commits); push every 2–3; after a restart resume at the first checkpoint not in `git log`; also commit after ~25–30K tokens read.
- **One purpose per commit:** content, source-doc fixes, status tick and CHANGELOG are separate commits. If hardware or firmware shows `docs/editing-capabilities.md` is wrong, fix it in its own commit and add a `Discrepancy:` line to the layout-doc section it concerns.
- **PR body:** checkpoints done n/N, contracts added, deviations, open questions, test commands + results.
- **Hardware precondition:** requires session 1 captures in `test/fixtures/hw/` (listed in `docs/hardware-sessions/session-1-manifest.md`). If missing, stop and report `awaiting hardware session` in *Open questions*; never assume access to the unit.
- No new dependencies or Actions (dev-deps: Vite, TypeScript, Vitest only); never edit `LICENSE`.
- Tag device facts `hw`/`src`/`doc`; hardware beats firmware beats docs; log discrepancies in the layout doc.
- Do not do other steps. If blocked → *Open questions* in `docs/plan-status.md`, stop.
- **Done =** `tsc --noEmit` + Vitest green (once steps 11–13 exist), Markdown lint clean, step ticked in
  `docs/plan-status.md`, new signatures under *Contracts*; README/CONTRIBUTING/AGENTS.md/CHANGELOG
  updated if commands or behavior changed.

---

## Read first

- Layout doc Sections 3.1, 3.2, 4.1, 4.2 (by line range); `docs/hardware-sessions/log-format.md`
- Contracts for `sysex`, `transport` (`parseSessionLog`)

## Do

Using the maintainer's session 1 captures (`s1-baseline.*`), verify the **wire format** on real hardware:

1. Write `tools/analyze-session.mjs` (plain Node ESM, no dependencies): parses a `.log`, checks every message
   against Sections 4.1/4.2 framing, validates the checksum per Section 3.1, applies the v3-vs-v2 rule of
   Section 3.2, and confirms that the three repeated reads are byte-identical.
2. Run it on the baseline. For each Section 3.1/3.2/4.1/4.2 fact it confirms, change the tag to `hw` and cite the
   capture file. Add the unit's **software version** to the layout-doc header; if it is **not** v3.0, add an
   *Open question* and stop for the maintainer.
3. Where hardware disagrees with firmware or docs, fix the layout doc **in its own commit** and add a
   `Discrepancy:` line.

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. `tools/analyze-session.mjs` + test on a synthetic log
2. Run on baseline; tag Section 3.x `hw`
3. Tag Section 4.x `hw`; unit software version
4. Discrepancy fixes (own commits)

## Acceptance

The analyzer exits 0 on the baseline; every Section 3 and 4 fact is tagged `hw` or listed as unverified with a
reason.

PR title: `docs: memory layout — hardware verification of framing and checksum`
