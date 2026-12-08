# Step 22 — HW 1: read-only session runbook and capture manifest

Phase 2 (Wire format + hardware contact) · **Needs:** 14, 21 · Index: [`00-index.md`](00-index.md)

**Branch:** `plan/22-hw-runbook-1`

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
  `plan/22-hw-runbook-1`, never `main`. Open the PR with the GitHub MCP if it can, else report the branch.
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

- Layout doc Section 1 and Section 2.4 (consolidated table) — tables only
- Contracts for the capture page (step 21); `docs/hardware-validation.md` does not exist yet (step 30)

## Do

You cannot touch the unit. Write the **runbook and capture manifest the maintainer will run**:

1. `docs/hardware-sessions/README.md`: roles (agents write tools and runbooks; the maintainer runs sessions and
   commits captures), safety rules (back up first into gitignored `backups/`; read-only sessions run with the
   unit's protect switch **on**; stop on any unexpected reply), and file locations: `test/fixtures/hw/`
   (committed captures, maintainer's consent — they contain the unit's current data), `backups/` (never
   committed), `docs/hardware-sessions/reports/`.
2. `docs/hardware-sessions/session-1-readonly.md`: numbered procedure — record the unit's **software version**
   (power-up display), connect with the capture page, probe, **Read ×3**, download `s1-baseline` (`.bin`/`.syx`/
   `.log`), then the differential captures below.
3. `docs/hardware-sessions/session-1-manifest.md`: **differential capture table** generated from layout
   Sections 1 and 2.4. Columns: label, front-panel change (parameter and value, on a **scratch Setup/Instrument**),
   expected byte offset, expected stored value, file. Cover: baseline; tempo at min/max and every segment boundary;
   P21 ×4 settings; P30 ×3 (min/mid/max); P20/P22 min/max; each destination rule × (min, a special, max); Setup
   item references (bank, number, `A` flag); split points; sliders; a few Instrument 1 params; Master MP1/MP2.
   Order rows by priority: baseline and encodings first.
4. `docs/hardware-sessions/panel-truth.md`: a template the maintainer fills with what the front panel shows for
   the baseline (Setup 1 item list, splits, tempo, Instrument 1 key params, MP1/MP2).

## Commit checkpoints

Make **one commit per item** (push every 2–3). Mark progress by commit, not memory — after a restart, resume at the first item not yet in `git log`.

1. `docs/hardware-sessions/README.md` (roles, safety, locations)
2. `session-1-readonly.md` procedure
3. Manifest: baseline + tempo + P20–P22/P30 rows
4. Manifest: destination, item refs, splits, sliders, Instrument, Master rows
5. `panel-truth.md` template

## Acceptance

A maintainer can follow the runbook without reading any code; every encoding in Section 2.4 has at least three
manifest rows; no instruction touches Master/Instrument/list memory except through front-panel edits on scratch items.

PR title: `docs: hardware session 1 runbook and capture manifest`
