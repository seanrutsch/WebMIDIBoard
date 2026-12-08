# Step 30 — Hardware verification matrix

Phase 2 (Wire format + hardware contact) · **Needs:** 29 · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/30-hardware-verification-matrix`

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
  `plan/30-hardware-verification-matrix`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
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

- Layout Section 5.2 (`doc`-only list, unknowns); `node tools/check-layout.mjs --doc-only` output
- `docs/hardware-sessions/README.md`

## Do

Create `docs/hardware-validation.md` as a **living verification matrix** (later steps update their rows):

| Item | Procedure (summary) | Session / step | Unlocks |
| --- | --- | --- | --- |
| 1 | Read-only probe and 8192-byte read; compare with codecs | Session 1 / steps 21–25, 42, 45 | G1 |
| 2 | Write one scratch Setup slot; read back | Session 2 / steps 49–50 | G2 |
| 3 | Protect-switch behavior (error 40) | Session 2 / step 50 | G2 |
| 4 | Ack timing and maximum safe chunk size | Session 2 / step 50 | G2 |
| 5 | A/B preview restore | Session 5 / step 69 | A/B preview |
| 6 | Bulk write and factory restore | Session 3 / steps 53–54 | G3 |

Add (a) a **status column** (`verified hw` / `pending`) — items already confirmed by steps 23–25 are marked now;
(b) a section mapping every remaining `doc`-only or unknown fact that a write path depends on to the item that
will confirm it; (c) a one-paragraph safety preamble (back up first; stop on any unexpected reply).

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. Matrix table with items 1–6 and statuses
2. Mapping of `doc`-only/unknown facts to items
3. Safety preamble

## Acceptance

Every `doc`-only dependency of a write path maps to an item; item numbers 1–6 are stable (other steps cite them).

PR title: `docs: add hardware verification matrix`
