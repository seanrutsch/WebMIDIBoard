# WebMIDIBoard Implementation Plan — Index

Status: **planning only.** Written for coding agents with a ~60K-token context window. Each step
below is a self-contained run with its own document, sized to fit comfortably in that window. Run
steps in dependency order, **one PR per step**.

## What is being built

A **local-only** browser editor for the Kurzweil MIDIBOARD (1986–88 MIDI master keyboard) using
WebMIDI SysEx: read the unit's 8192-byte Setup memory, edit Setups / Instruments / Master
parameters / MIDI and arpeggiator-note lists, and write changes back. Stack: TypeScript + Vite +
Vitest, vanilla DOM, zero runtime dependencies, GPL v3.

## Steps

Phases: 0 decisions + layout spike (1–15) · 1 toolchain (16–19) · 2 domain core (20–34) ·
3 transport and sync (35–45) · 4 UI (46–57) · 5 optional follow-ups (58–63).
Steps 2–14 build `docs/memory-layout.md` in small pieces; steps 11–12 build the test fixtures.

| Step | File | Title | Phase | Needs |
| --- | --- | --- | --- | --- |
| 01 | `01-decisions.md` | Record decisions (defaults approved) | 0 | — |
| 02 | `02-layout-record-inventory.md` | Layout A: record inventory and offsets | 0 | — |
| 03 | `03-layout-enc-tempo.md` | Layout B1: tempo (P26) encoding | 0 | 2 |
| 04 | `04-layout-enc-simple-params.md` | Layout B2: P20/P21/P22/P30 encodings | 0 | 2 |
| 05 | `05-layout-enc-destinations.md` | Layout B3: MIDI-destination offset encodings | 0 | 2 |
| 06 | `06-layout-enc-sweep.md` | Layout B4: firmware sweep and round-trip table | 0 | 3, 4, 5 |
| 07 | `07-layout-checksum.md` | Layout C1: dump checksum | 0 | 2 |
| 08 | `08-layout-dump-versions.md` | Layout C2: v2.x vs v3 dump detection | 0 | 7 |
| 09 | `09-layout-sysex-messages.md` | Layout D1: SysEx header and message layouts | 0 | 2 |
| 10 | `10-layout-sysex-dump-limits.md` | Layout D2: bulk dump, addressing, limits, chunk size | 0 | 9 |
| 11 | `11-fixtures-factory.md` | Fixtures A: generator + factory image | 0 | 2–10 |
| 12 | `12-fixtures-vector2.md` | Fixtures B: second test vector | 0 | 11 |
| 13 | `13-layout-audit-tags.md` | Layout audit A: tags and discrepancy log | 0 | 2–12 |
| 14 | `14-layout-audit-unknowns.md` | Layout audit B: unknowns, doc-only list, self-test | 0 | 13 |
| 15 | `15-hardware-validation-checklist.md` | Hardware-validation checklist | 0 | 14 |
| 16 | `16-package-json.md` | package.json | 1 | 1 |
| 17 | `17-tsconfig-and-vite.md` | tsconfig, Vite config, .gitignore | 1 | 16 |
| 18 | `18-ci.md` | CI typecheck and test jobs | 1 | 17 |
| 19 | `19-docs-sync.md` | README / AGENTS / CONTRIBUTING / CHANGELOG sync | 1 | 18 |
| 20 | `20-schema-core.md` | Schema A: descriptor type, Master params, list fields | 2 | 14, 18 |
| 21 | `21-schema-setup.md` | Schema B: Setup parameters P1–P30 | 2 | 20 |
| 22 | `22-schema-instrument-a.md` | Schema C: Instrument params, first groups | 2 | 21 |
| 23 | `23-schema-instrument-b.md` | Schema D: Instrument params, remaining groups | 2 | 22 |
| 24 | `24-model-types.md` | Model types | 2 | 23 |
| 25 | `25-factory-instrument-and-setup-default.md` | Factory A: Instrument 1 and default Setup | 2 | 24 |
| 26 | `26-factory-setups-and-builder.md` | Factory B: Setups 1–11 and memory builder | 2 | 25 |
| 27 | `27-validation-ranges.md` | Validation A: schema-driven range engine | 2 | 24 |
| 28 | `28-validation-rules.md` | Validation B: cross-field rules (42–45, 56) | 2 | 27 |
| 29 | `29-codecs-setup-master.md` | Codecs A: Setup and Master records | 2 | 26, 28 |
| 30 | `30-codecs-instrument-lists.md` | Codecs B: Instrument and list records | 2 | 29 |
| 31 | `31-codecs-aggregate.md` | Codecs C: full-memory encode/decode vs fixtures | 2 | 30 |
| 32 | `32-sysex-nibbles-dump.md` | SysEx A: nibbles, bulk dump, checksum, v2 detection | 2 | 31 |
| 33 | `33-sysex-messages.md` | SysEx B: Read/Write/Ack builders and write planner | 2 | 32 |
| 34 | `34-sysex-reassembler.md` | SysEx C: incoming-message reassembler | 2 | 33 |
| 35 | `35-transport-fake.md` | Transport A: interface, FakeTransport, contract suite | 3 | 34 |
| 36 | `36-transport-webmidi.md` | Transport B: WebMidiTransport | 3 | 35 |
| 37 | `37-transport-replay.md` | Transport C: ReplayTransport and recorder | 3 | 35 |
| 38 | `38-sync-read.md` | Sync A: read-only DeviceSession | 3 | 35 |
| 39 | `39-sync-viewer.md` | Sync B: minimal viewer and dump download | 3 | 38 |
| 40 | `40-write-chunked.md` | Write A: chunked, ack-gated writeRegions | 3 | 38 |
| 41 | `41-write-verify-protect.md` | Write B: verify-after-write and protect flow | 3 | 40 |
| 42 | `42-write-backup-gate.md` | Write C: backup-first and unverified gate | 3 | 41 |
| 43 | `43-cache-mirror.md` | Cache A: localStorage mirror | 3 | 38 |
| 44 | `44-cache-formats.md` | Cache B: backup/import formats | 3 | 43 |
| 45 | `45-factory-restore.md` | Cache C: factory restore | 3 | 42, 44 |
| 46 | `46-shell.md` | UI A: shell, status bar, navigation, port pickers | 4 | 39 |
| 47 | `47-draft-and-guard.md` | UI B: draft buffer and unsaved-changes guard | 4 | 46 |
| 48 | `48-form-renderer.md` | UI C: schema-driven form renderer | 4 | 47 |
| 49 | `49-setup-editor.md` | Setup editor | 4 | 48 (saving: 40–42) |
| 50 | `50-setup-splits-sliders.md` | Setup params A: splits and sliders | 4 | 49 |
| 51 | `51-setup-arp-group.md` | Setup params B: arpeggiator group P20–P30 | 4 | 50 |
| 52 | `52-instrument-picker-core.md` | Instrument editor A: picker and core groups | 4 | 48 (saving: 40–42) |
| 53 | `53-instrument-controllers.md` | Instrument editor B: controllers and buttons | 4 | 52 |
| 54 | `54-instrument-save-flows.md` | Instrument editor C: clone, overwrite, guards | 4 | 53 |
| 55 | `55-master-params-editor.md` | Master parameters editor | 4 | 48 (saving: 40–42) |
| 56 | `56-midi-list-editor.md` | MIDI list editor | 4 | 48 (saving: 40–42) |
| 57 | `57-arp-list-editor.md` | Arpeggiator note list editor | 4 | 48 (saving: 40–42) |
| 58 | `58-ab-journal.md` | A/B preview A: crash-safe journal | 5 | 42, 54, gate G3 |
| 59 | `59-ab-preview.md` | A/B preview B: preview writer and UI | 5 | 58 |
| 60 | `60-live-monitor.md` | Live MIDI monitor | 5 | 37 |
| 61 | `61-arp-preview.md` | In-browser arpeggiator preview | 5 | 51 |
| 62 | `62-convenience-tools.md` | PC sender and bin-bank grids | 5 | 48 |
| 63 | `63-help-content.md` | Known-device-behaviors help | 5 | 48 |

"Saving: 40–42" means the editor can be built and tested against drafts earlier, but its Save action
needs the write path (steps 40–42); until then Save is disabled with an explanatory note.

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
         - [ ] 11 - [ ] 12 - [ ] 13 - [ ] 14 - [ ] 15
Phase 1: - [ ] 16 - [ ] 17 - [ ] 18 - [ ] 19
Phase 2: - [ ] 20 - [ ] 21 - [ ] 22 - [ ] 23 - [ ] 24 - [ ] 25 - [ ] 26 - [ ] 27 - [ ] 28 - [ ] 29
         - [ ] 30 - [ ] 31 - [ ] 32 - [ ] 33 - [ ] 34
Phase 3: - [ ] 35 - [ ] 36 - [ ] 37 - [ ] 38 - [ ] 39 - [ ] 40 - [ ] 41 - [ ] 42 - [ ] 43 - [ ] 44
         - [ ] 45
Phase 4: - [ ] 46 - [ ] 47 - [ ] 48 - [ ] 49 - [ ] 50 - [ ] 51 - [ ] 52 - [ ] 53 - [ ] 54 - [ ] 55
         - [ ] 56 - [ ] 57
Phase 5: - [ ] 58 - [ ] 59 - [ ] 60 - [ ] 61 - [ ] 62 - [ ] 63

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
| `hw` | Confirmed on a real unit (none initially) |
| `src` | Derived from v3.0 firmware source (local clone of `seanrutsch/MIDIBoard_Source`, e.g. `MB_STORAGE.A`; record the commit SHA) |
| `doc` | Only stated in `docs/editing-capabilities.md` or the manuals |

Firmware source overrides docs. `doc`-only facts must not gate a destructive action without
appearing in `docs/hardware-validation.md`.

## `docs/memory-layout.md` structure

| Section | Built by step | Content |
| --- | --- | --- |
| 1 | 02 | Region and records: offsets, sizes, bank layout, item references |
| 2.1–2.4 | 03–06 | Stored-vs-panel encodings: tempo; P20/P21/P22/P30; destination offsets; sweep + round-trip table |
| 3.1–3.2 | 07–08 | Checksum; v2.x vs v3 detection |
| 4.1–4.2 | 09–10 | SysEx header/messages; bulk dump, addressing, limits, chunk size |
| 5.1–5.2 | 13–14 | Evidence audit + discrepancy log; unknowns, `doc`-only list, self-test |

## Hardware gates

| Gate | Requirement |
| --- | --- |
| G0 | (now) CI only: typecheck, unit tests, FakeTransport integration tests. Write path flagged "unverified". |
| G1 | Unit available: read-only probe, 8192-byte read matches codecs, scratch-slot write + read-back. Captures committed as replay fixtures. |
| G2 | Protect-switch behavior, ack timing, tuned chunk size. Removes the "unverified" flag. |
| G3 | A/B preview restore, bulk write, factory restore. Unlocks full-support claims and the hardware-dependent items in steps 58–63. |

If a gate fails, fix `docs/memory-layout.md` / the schema first, then the code.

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
               list-editor/ arp-list-editor/ monitor/
test/fixtures/ factory image, second vector, matching .syx dumps (steps 11–12)
docs/          memory-layout.md, plan-decisions.md, plan-status.md, hardware-validation.md
```

## Shared contracts (target names; if you must differ, record it under *Deviations*)

- `schema`: `ParamDescriptor`; tables `SETUP_PARAMS`, `INSTRUMENT_PARAMS`, `MASTER_PARAMS`, `LIST_FIELDS`.
- `model`: types `Setup`, `Instrument`, `MasterParams`, `MidiList`, `DeviceMemory`; `buildFactoryMemory()`.
- `validation`: `validate(target) → ValidationError[]` with `{ code, field, message }` (device codes 40–60).
- `memory`: `decodeMemory(bytes) → DeviceMemory`, `encodeMemory(mem) → Uint8Array(8192)`.
- `sysex`: `packNibbles`/`unpackNibbles`, `encodeBulkDump`/`decodeBulkDump`, `buildRead`/`buildWrite`,
  `parseAck`, `planWrites`, `SysexReassembler`.
- `transport`: interface `MidiTransport { send, onMessage, onState, close }`; `WebMidiTransport`,
  `FakeTransport`, `ReplayTransport`.
- `sync`: `DeviceSession` (`connect`, `refresh`, `readAll`, and, from step 40, `writeRegions`).

## Browser support

Chromium-based browsers and Firefox (with its SysEx permission prompt). **Safari lacks WebMIDI.**
`localhost` counts as a secure context; never use `file://`. Offline editing of imported dumps and
the FakeTransport must work in unsupported browsers.
