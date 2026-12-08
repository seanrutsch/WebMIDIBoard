# WebMIDIBoard Implementation Plan — Index

Status: **planning only.** Written for coding agents with a ~60K-token context window. Each step
below is a self-contained run with its own document, sized to fit comfortably in that window;
hardware steps (`runbook` / `analysis` in the table) require the maintainer to run sessions
against the real unit. Run steps in dependency order, **one PR per step**.

## What is being built

A **local-only** browser editor for the Kurzweil MIDIBOARD (1986–88 MIDI master keyboard) using
WebMIDI SysEx: read the unit's 8192-byte Setup memory, edit Setups / Instruments / Master
parameters / MIDI and arpeggiator-note lists, and write changes back. Stack: TypeScript + Vite +
Vitest, vanilla DOM, zero runtime dependencies, GPL v3.

## Steps

Phases: 0 layout spike (1–10, done) · 1 toolchain (11–14) · 2 wire format + hardware contact (15–30) · 3 domain core (31–42) ·
4 fake device, write path, cache (43–54) · 5 UI (55–67) · 6 optional follow-ups (68–73).
Steps 2–10 build `docs/memory-layout.md` in small pieces (§1–§4) and steps 28–29 audit it (§5); steps 26–27 build the test fixtures.

| Step | File | Title | Phase | Needs | HW |
| --- | --- | --- | --- | --- | --- |
| 01 | `01-decisions.md` | Record decisions (defaults approved) | 0 | — | — |
| 02 | `02-layout-record-inventory.md` | Layout A: record inventory and offsets | 0 | — | — |
| 03 | `03-layout-enc-tempo.md` | Layout B1: tempo (P26) encoding | 0 | 2 | — |
| 04 | `04-layout-enc-simple-params.md` | Layout B2: P20/P21/P22/P30 encodings | 0 | 2 | — |
| 05 | `05-layout-enc-destinations.md` | Layout B3: MIDI-destination offset encodings | 0 | 2 | — |
| 06 | `06-layout-enc-sweep.md` | Layout B4: firmware sweep and round-trip table | 0 | 3, 4, 5 | — |
| 07 | `07-layout-checksum.md` | Layout C1: dump checksum | 0 | 2 | — |
| 08 | `08-layout-dump-versions.md` | Layout C2: v2.x vs v3 dump detection | 0 | 7 | — |
| 09 | `09-layout-sysex-messages.md` | Layout D1: SysEx header and message layouts | 0 | 2 | — |
| 10 | `10-layout-sysex-dump-limits.md` | Layout D2: bulk dump, addressing, limits, chunk size | 0 | 9 | — |
| 11 | `11-package-json.md` | package.json | 1 | 1 | — |
| 12 | `12-tsconfig-and-vite.md` | tsconfig, Vite config, .gitignore | 1 | 11 | — |
| 13 | `13-ci.md` | CI typecheck and test jobs | 1 | 12 | — |
| 14 | `14-docs-sync.md` | README / AGENTS / CONTRIBUTING / CHANGELOG sync | 1 | 13 | — |
| 15 | `15-sysex-nibbles-dump.md` | SysEx A: nibbles, bulk dump, checksum, v2 detection | 2 | 10, 13 | — |
| 16 | `16-sysex-messages.md` | SysEx B: Read/Write/Ack builders and write planner | 2 | 15 | — |
| 17 | `17-sysex-reassembler.md` | SysEx C: incoming-message reassembler | 2 | 16 | — |
| 18 | `18-transport-webmidi.md` | Transport A: interface and WebMidiTransport | 2 | 17 | — |
| 19 | `19-transport-replay.md` | Transport B: session recorder and ReplayTransport | 2 | 18 | — |
| 20 | `20-sync-read.md` | Sync A: read-only DeviceSession (raw bytes) | 2 | 19 | — |
| 21 | `21-capture-page.md` | Capture page: read-only hardware tool | 2 | 20 | — |
| 22 | `22-hw-runbook-1.md` | HW 1: read-only session runbook and capture manifest | 2 | 14, 21 | runbook |
| 23 | `23-hw-analysis-framing.md` | HW 1A: verify framing, checksum, versions on hardware | 2 | 22 + session 1 captures | analysis |
| 24 | `24-hw-analysis-records.md` | HW 1B: verify record layout on hardware | 2 | 23 | analysis |
| 25 | `25-hw-analysis-encodings.md` | HW 1C: verify encodings on hardware | 2 | 24 | analysis |
| 26 | `26-fixtures-factory.md` | Fixtures A: firmware factory image + hardware capture catalog | 2 | 25 | — |
| 27 | `27-fixtures-vector2.md` | Fixtures B: second test vector | 2 | 26 | — |
| 28 | `28-layout-audit-tags.md` | Layout audit A: tags and discrepancy log | 2 | 27 | — |
| 29 | `29-layout-audit-unknowns.md` | Layout audit B: unknowns, doc-only list, self-test | 2 | 28 | — |
| 30 | `30-hardware-verification-matrix.md` | Hardware verification matrix | 2 | 29 | — |
| 31 | `31-schema-core.md` | Schema A: descriptor type, Master params, list fields | 3 | 13, 30 | — |
| 32 | `32-schema-setup.md` | Schema B: Setup parameters P1–P30 | 3 | 31 | — |
| 33 | `33-schema-instrument-a.md` | Schema C: Instrument params, first groups | 3 | 32 | — |
| 34 | `34-schema-instrument-b.md` | Schema D: Instrument params, remaining groups | 3 | 33 | — |
| 35 | `35-model-types.md` | Model types | 3 | 34 | — |
| 36 | `36-factory-instrument-and-setup-default.md` | Factory A: Instrument 1 and default Setup | 3 | 35 | — |
| 37 | `37-factory-setups-and-builder.md` | Factory B: Setups 1–11 and memory builder | 3 | 36 | — |
| 38 | `38-validation-ranges.md` | Validation A: schema-driven range engine | 3 | 35 | — |
| 39 | `39-validation-rules.md` | Validation B: cross-field rules (42–45, 56) | 3 | 38 | — |
| 40 | `40-codecs-setup-master.md` | Codecs A: Setup and Master records | 3 | 37, 39 | — |
| 41 | `41-codecs-instrument-lists.md` | Codecs B: Instrument and list records | 3 | 40 | — |
| 42 | `42-codecs-aggregate.md` | Codecs C: full-memory encode/decode vs fixtures and hardware dump | 3 | 41 | — |
| 43 | `43-transport-fake.md` | FakeTransport and contract suite | 4 | 42 | — |
| 44 | `44-conformance-runner.md` | Conformance runner (read-only, real device) | 4 | 43, 21 | — |
| 45 | `45-fake-alignment.md` | HW: align FakeTransport with conformance report | 4 | 44 + conformance report | analysis |
| 46 | `46-write-chunked.md` | Write A: chunked, ack-gated writeRegions | 4 | 45 | — |
| 47 | `47-write-verify-protect.md` | Write B: verify-after-write and protect flow | 4 | 46 | — |
| 48 | `48-write-backup-gate.md` | Write C: backup-first and hardware-verified flag | 4 | 47 | — |
| 49 | `49-write-test-panel.md` | Write-test panel and HW session 2 runbook | 4 | 48, 30 | runbook |
| 50 | `50-hw-analysis-write.md` | HW 2: analyze write session, tune chunk size, enable writes | 4 | 49 + session 2 results | analysis |
| 51 | `51-cache-mirror.md` | Cache A: localStorage mirror | 4 | 20, 42 | — |
| 52 | `52-cache-formats.md` | Cache B: backup/import formats | 4 | 51 | — |
| 53 | `53-factory-restore.md` | Cache C: factory restore and HW session 3 runbook | 4 | 48, 52 | runbook |
| 54 | `54-hw-analysis-restore.md` | HW 3: analyze bulk-write and factory-restore session | 4 | 53 + session 3 results | analysis |
| 55 | `55-shell.md` | UI A: shell, status bar, navigation, port pickers | 5 | 48 | — |
| 56 | `56-draft-and-guard.md` | UI B: draft buffer and unsaved-changes guard | 5 | 55 | — |
| 57 | `57-form-renderer.md` | UI C: schema-driven form renderer | 5 | 56 | — |
| 58 | `58-setup-editor.md` | Setup editor | 5 | 57 (saving: 50) | — |
| 59 | `59-setup-splits-sliders.md` | Setup params A: splits and sliders | 5 | 58 | — |
| 60 | `60-setup-arp-group.md` | Setup params B: arpeggiator group P20–P30 | 5 | 59 | — |
| 61 | `61-instrument-picker-core.md` | Instrument editor A: picker and core groups | 5 | 57 (saving: 50) | — |
| 62 | `62-instrument-controllers.md` | Instrument editor B: controllers and buttons | 5 | 61 | — |
| 63 | `63-instrument-save-flows.md` | Instrument editor C: clone, overwrite, guards | 5 | 62 | — |
| 64 | `64-master-params-editor.md` | Master parameters editor | 5 | 57 (saving: 50) | — |
| 65 | `65-midi-list-editor.md` | MIDI list editor | 5 | 57 (saving: 50) | — |
| 66 | `66-arp-list-editor.md` | Arpeggiator note list editor | 5 | 57 (saving: 50) | — |
| 67 | `67-hw-ui-acceptance.md` | HW 4: UI acceptance session runbook | 5 | 50, 58–66 | runbook |
| 68 | `68-ab-journal.md` | A/B preview A: crash-safe journal | 6 | 50, 63, 54 | — |
| 69 | `69-ab-preview.md` | A/B preview B: preview writer and UI | 6 | 68 | — |
| 70 | `70-live-monitor.md` | Live MIDI monitor | 6 | 19 | — |
| 71 | `71-arp-preview.md` | In-browser arpeggiator preview | 6 | 60 | — |
| 72 | `72-convenience-tools.md` | PC sender and bin-bank grids | 6 | 57 | — |
| 73 | `73-help-content.md` | Known-device-behaviors help | 6 | 57 | — |

`saving: 50` means the editor can be built and tested against drafts earlier, but
its Save action needs the verified write path (steps 46–50); until step 50 sets `WRITE_VERIFIED_ON_HARDWARE`, Save is
disabled with an explanatory note (or enabled only with `?unverified-writes=1`).

## Workspace setup (every run)

Agents work on **local git clones**, not on remote files:

```bash
# in the agent's workspace directory (skip a clone that already exists; otherwise clone)
git clone https://github.com/seanrutsch/WebMIDIBoard.git      # work repo: branch, commit, PR here
git clone https://github.com/seanrutsch/MIDIBoard_Source.git  # v3.0 firmware: READ-ONLY reference
git -C WebMIDIBoard pull && git -C MIDIBoard_Source pull       # update existing clones
```

- Both repos live side by side (`./WebMIDIBoard`, `./MIDIBoard_Source`). Run all plan commands from
  inside `WebMIDIBoard`; read firmware files via `../MIDIBoard_Source/...`.
- Never modify, commit to, or push `MIDIBoard_Source`. Record the commit SHA used whenever a fact is
  derived from it (`docs/memory-layout.md`, fixtures).
- Branch, commit and push `WebMIDIBoard` with git. Open the PR with the GitHub MCP if it supports
  that; otherwise report the pushed branch name for the maintainer to open.
- If a clone, pull or push fails, record it under *Open questions* in `docs/plan-status.md` and stop.

## Run protocol (every step)

0. Ensure both clones exist locally and are up to date (see Workspace setup).
1. Read `docs/plan-status.md`; confirm the step's *Needs* are ticked. Stop if not.
1b. If the step has a hardware precondition (stated in its Rules), verify the required
    captures/reports exist in the repo; if not, add `awaiting hardware session` to
    *Open questions* and stop. Never assume access to the unit.
2. Read only the step file, its "Read first" list, and cited § sections.
3. Branch `plan/<NN>-<slug>`; do the work in small commits — from step 7 on, one commit per *Commit
   checkpoint*, pushed every 2–3 commits, so progress survives context compaction (resume from
   `git log` on the existing branch).
4. Tick the step in `docs/plan-status.md`; record exact exported signatures under *Contracts* and any
   departures from the plan under *Deviations*.
5. Check the step's acceptance list, then open the PR (summary + how tested; until gate G1 state
   explicitly that no hardware was used).

## Approved decisions (defaults; no further questions)

Stack TypeScript + Vite + Vitest; vanilla-DOM UI, no UI framework; **no happy-dom and no
Playwright** (test pure view-model functions and use FakeTransport for integration tests); v2.x
dumps are detected and refused for writing; local-only (`localhost`), no deployment.

## `docs/plan-status.md` template

```markdown
# Plan status

## Steps
Phase 0: - [ ] 01 - [ ] 02 - [ ] 03 - [ ] 04 - [ ] 05 - [ ] 06 - [ ] 07 - [ ] 08 - [ ] 09 - [ ] 10
Phase 1: - [ ] 11 - [ ] 12 - [ ] 13 - [ ] 14
Phase 2: - [ ] 15 - [ ] 16 - [ ] 17 - [ ] 18 - [ ] 19 - [ ] 20 - [ ] 21 - [ ] 22 - [ ] 23 - [ ] 24
         - [ ] 25 - [ ] 26 - [ ] 27 - [ ] 28 - [ ] 29 - [ ] 30
Phase 3: - [ ] 31 - [ ] 32 - [ ] 33 - [ ] 34 - [ ] 35 - [ ] 36 - [ ] 37 - [ ] 38 - [ ] 39 - [ ] 40
         - [ ] 41 - [ ] 42
Phase 4: - [ ] 43 - [ ] 44 - [ ] 45 - [ ] 46 - [ ] 47 - [ ] 48 - [ ] 49 - [ ] 50 - [ ] 51 - [ ] 52
         - [ ] 53 - [ ] 54
Phase 5: - [ ] 55 - [ ] 56 - [ ] 57 - [ ] 58 - [ ] 59 - [ ] 60 - [ ] 61 - [ ] 62 - [ ] 63 - [ ] 64
         - [ ] 65 - [ ] 66 - [ ] 67
Phase 6: - [ ] 68 - [ ] 69 - [ ] 70 - [ ] 71 - [ ] 72 - [ ] 73

## Hardware gates reached
(none)

## Contracts (exact exported signatures, added by the run that creates them)

## Deviations

## Open questions
```

## Evidence levels

Every device fact (layout doc, schema entries, fixtures) carries one tag:

| Tag | Meaning |
| --- | --- |
| `hw` | Confirmed on the real unit (captures in `test/fixtures/hw/`) |
| `src` | Derived from v3.0 firmware in the local clone (with commit SHA) |
| `doc` | Only stated in `docs/editing-capabilities.md` or manuals |

Precedence `hw` > `src` > `doc`; `doc`-only facts must not gate a destructive action without
appearing in `docs/hardware-validation.md`.

## `docs/memory-layout.md` structure

| Section | Built by step | Content |
| --- | --- | --- |
| 1 | 02 | Region and records: offsets, sizes, bank layout, item references (tags updated to `hw` by steps 23–25) |
| 2.1–2.4 | 03–06 | Stored-vs-panel encodings: tempo; P20/P21/P22/P30; destination offsets; sweep + round-trip table (tags updated to `hw` by steps 23–25) |
| 3.1–3.2 | 07–08 | Checksum; v2.x vs v3 detection (tags updated to `hw` by steps 23–25) |
| 4.1–4.2 | 09–10 | SysEx header/messages; bulk dump, addressing, limits, chunk size (tags updated to `hw` by steps 23–25, and 50, 54 for Section 4.2) |
| 5.1–5.2 | 28–29 | Evidence audit + discrepancy log; unknowns, `doc`-only list, self-test |

## Hardware gates

| Gate | Requirement | Recorded by |
| --- | --- | --- |
| G1 | Read-only behavior verified on hardware: framing, checksum, layout, encodings, conformance | steps 25 and 45 |
| G2 | Writes verified: scratch-slot write/verify/restore, protect behavior, ack timing, chunk size; unverified flag removed | step 50 |
| G3 | Destructive operations verified: bulk write and factory restore | step 54 |

If a gate fails, fix `docs/memory-layout.md` / the schema first, then the code.

## Hardware sessions

| Session | Runbook written by | Maintainer does | Analysis step |
| --- | --- | --- | --- |
| 1 read-only | 22 | captures baseline and differential dumps | 23–25 |
| 1b conformance | 44 | runs read-only conformance, commits report | 45 |
| 2 write | 49 | scratch-slot write test, timing, protect | 50 |
| 3 destructive (optional) | 53 | bulk write, factory restore, restore backup | 54 |
| 4 UI acceptance | 67 | edits via UI and compares front panel | maintainer records results |
| 5 A/B preview | 69 | stop, unplug and tab-close during preview | maintainer records results |

Files: `docs/hardware-sessions/` (runbooks, `reports/`, `panel-truth.md`), `test/fixtures/hw/`
(committed captures), `backups/` (gitignored, never committed).

## Intended source layout

```text
src/
  schema/      parameter descriptor tables (single source of truth)
  model/       object types + factory presets
  validation/  engine generated from schema + condition rules
  memory/      object <-> 8192-byte Setup-memory codecs
  sysex/       nibbles, bulk dump, Read/Write/Ack, reassembly, write planner
  transport/   WebMidiTransport, FakeTransport, ReplayTransport
  sync/        DeviceSession: read, verified write, protect flow, backup-first
  cache/       localStorage mirror, backup/import formats
  ui/          shell/ form/ setup-editor/ setup-params/ instrument/ master-params/
               list-editor/ arp-list-editor/ monitor/ diagnostics/ (capture page, conformance runner, write-test panel)
tools/         check-layout.mjs, analyze-session.mjs, diff-captures.mjs
test/
  contract/    transport contract suite
  fixtures/    factory image, second vector, matching .syx dumps; hw/ (committed captures)
docs/          memory-layout.md, plan-decisions.md, plan-status.md, hardware-validation.md,
               hardware-sessions/ (runbooks, reports/, panel-truth.md)
```

## Shared contracts (target names; if you must differ, record it under *Deviations*)

- `schema`: `ParamDescriptor`; tables `SETUP_PARAMS`, `INSTRUMENT_PARAMS`, `MASTER_PARAMS`, `LIST_FIELDS`.
- `model`: types `Setup`, `Instrument`, `MasterParams`, `MidiList`, `DeviceMemory`; `buildFactoryMemory()`.
- `validation`: `validate(target) → ValidationError[]` with `{ code, field, message }` (device codes 40–60).
- `memory`: `decodeMemory(bytes) → DeviceMemory`, `encodeMemory(mem) → Uint8Array(8192)`.
- `sysex`: `packNibbles`/`unpackNibbles`, `encodeBulkDump`/`decodeBulkDump`, `buildRead`/`buildWrite`,
  `parseAck`, `planWrites`, `SysexReassembler`.
- `transport`: `MidiTransport { send, onMessage, onState, close }`; `WebMidiTransport`,
  `MockTransport` (test helper), `recordTransport`, `ReplayTransport`, `FakeTransport`; session log
  format documented in `docs/hardware-sessions/log-format.md`.
- `sync`: `DeviceSession` (`connect`, `refresh`, `readAll`, `raw`; `memory` from step 42;
  `writeRegions` from step 46).
- `WRITE_VERIFIED_ON_HARDWARE` (constant; false until step 50) and `confirmBackup()` (step 48).

## Browser support

Chromium-based browsers and Firefox (with its SysEx permission prompt). **Safari lacks WebMIDI.**
`localhost` counts as a secure context; never use `file://`. Offline editing of imported dumps and
the FakeTransport must work in unsupported browsers.
