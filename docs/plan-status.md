# Plan status

## Steps

Phase 0: - [x] 01 - [x] 02 - [x] 03 - [x] 04 - [x] 05 - [x] 06 - [x] 07 - [x] 08 - [x] 09 - [x] 10
Phase 1: - [x] 11 - [x] 12 - [x] 13 - [x] 14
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

- Step 01: none — docs only.
- Step 02: none — docs only (`docs/memory-layout.md` Section 1; no code interfaces).
- Step 03: none — docs only (`docs/memory-layout.md` §2.1 tempo (P26) encoding; no code interfaces).
- Step 04: none — docs only (`docs/memory-layout.md` §2.2 simple setup-parameter encodings P20/P21/P22/P30; no code interfaces).
- Step 05: none — docs only (`docs/memory-layout.md` §2.3 MIDI-destination offset encodings; no code interfaces).
- Step 07: none — docs only (`docs/memory-layout.md` §3 dump checksum `NVRCSUM`: 16-bit rotate-then-add algorithm, coverage, verification/failure behavior, regeneration points, worked examples; no code interfaces).
- Step 08: none — docs only (`docs/memory-layout.md` §3.5 v2.x vs v3 dump detection: length-based rule, per-version lengths, structural differences, typed outcome; no code interfaces).
- Step 09: none — docs only (`docs/memory-layout.md` §4.1 SysEx header and message layouts: common 5-byte header with unit-ID/MP2 matching, Read `06` / Write `05` data layouts, complete 6-byte Ack `7F`, error-reply behavior incl. 40 protect (panel-only), device-side receive gates; no code interfaces).
- Step 10: none — docs only (`docs/memory-layout.md` §4.2 bulk dump message layout, addressing rules, size/timing limits, recommended 512-byte Write chunk; no code interfaces).
- Step 11: none — toolchain only (`package.json` npm scripts + devDependencies Vite/TypeScript/Vitest + `package-lock.json`; no code interfaces).
- Step 12: none — toolchain only (`tsconfig.json` strict/ES2022+DOM, `vite.config.ts` localhost-bound dev server, `index.html` + minimal `src/main.ts` entry, `test/smoke.test.ts` Vitest smoke test; no code interfaces).
- Step 13: none — toolchain/CI only (`.github/workflows/ci.yml` gains a `typecheck` job — `npm ci` + `npm run typecheck` — and a `test` job — `npm ci` + `npm test` — on Node 22 via `actions/checkout@v7`/`actions/setup-node@v7`; no deploy job, no new Actions or dependencies; no code interfaces).
- Step 14: none — docs only (README "Running locally" + "Hardware" sections, browser support Chromium/Firefox, `.gitignore` `backups/`, AGENTS.md warning retired, CONTRIBUTING/AGENTS command lists re-verified against `package.json`; no code interfaces).

## Deviations

- Step 01: the index template places section headings directly above content; blank lines were added so `markdownlint-cli2` passes (CI lints all Markdown).
- Step 03: `docs/memory-layout.md`'s header said encodings/checksum/SysEx framing "are owned by plan steps 03–05" (pre-migration numbering); corrected to "steps 03–10 (§2, §3 and §4 below)".
- Step 04: the step brief hinted P30's stored value is panel + 1; the firmware (`SVLS24`/`SVLG24`) implements stored = panel − 1. Firmware wins; documented in `docs/memory-layout.md` §2.2 discrepancy notes.
- Step 08: the step brief says to append “Section 3.2”, but §3.1–§3.4 were already written by step 07, so the section was appended as §3.5.
- Step 10: the source manual (`docs/editing-capabilities.md` §6.4) described the bad-checksum *load* display as “06 err”; 06 is the power-up diagnostic — corrected in the source doc in its own commit.
- Step 10: the citation-audit commit also fixed stale firmware line ranges in previously merged sections that cite the same routines (`SENDNBB`, `MIDUMP`, `HDRDUMP`, nibble merge-in, receive gate: §3.2, §3.5, §4.1.2, §4.1.3). A full-file scan of all 206 citations additionally flagged a handful of low-confidence citations in older sections; those were left untouched for a follow-up sweep.

## Open questions

- Step 09: what does the physical write-protect switch do to **SysEx-initiated** writes? v3.01 firmware has no `RAMPROT` check in the SysEx Write-Memory path (it would Ack unconditionally) and the SRAM protect-pin wiring is not visible from the 6502 source, so a protected unit may either silently refuse or silently commit external-editor writes (see `docs/memory-layout.md` §4.1.5). Confirm on real hardware at gate G1 before step 47 relies on protect as a safety net.
