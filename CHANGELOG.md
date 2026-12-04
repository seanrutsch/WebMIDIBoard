# Changelog

All notable changes to WebMIDIBoard will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) once releases begin.

## [Unreleased]

### Added

- Initial open source repository structure: README, contribution guide, code of conduct, security policy, changelog, issue and pull request templates, CI linting, and AI/LLM agent guidance (AGENTS.md).
- `docs/editing-capabilities.md`: complete reference for the Kurzweil MIDIBoard's onboard editing capabilities — memory model, edit modes, all parameter ranges and defaults, runtime semantics, persistence formats (SysEx), and validation rules — as design guidance for scaffolding the web application.
- `docs/memory-layout.md` (Section 1): byte layout of the battery-backed setup memory derived from the v3.0 firmware source (`seanrutsch/MIDIBoard_Source` @ `2989d47`) — 8192-byte region at `$2000`–$3FFF, per-record offsets and sizes (99 × 18-byte setups; 2 × 89 × 32-byte instruments; 2 × 10 × 30-byte MIDI lists incl. the arpeggiator note-list variant; 2 master params), main/auxiliary bank stacking, setup item-reference encoding, intra-record byte layouts, and index → offset formulas with worked examples.
- `docs/memory-layout.md` (Section 2.1): the tempo (P26) value encoding — the `SATEMPO` code byte maps sources 1–14 (codes 0–13) and fixed tempos on a piecewise scale (code 20–80→40–100, 81–155→102–250, 156–205→255–500, 206–254→510–990; code 255 = internal 1000 bpm displayed as 999), with bidirectional conversion rules (round-half-up encode, error-54 rejection of entry 0 and 15–39, reserved codes 14–19) and a verified round-trip table — derived from the v3.0 firmware source (`ECODTPO`/`DCODTPO`, `INPATPO`, `DISATPO`).
- `docs/memory-layout.md` (Section 2.2): the simple setup-parameter encodings — P20 arpeggiator region and P22 latch mode are raw (panel = stored, confirmed from firmware), P21 latch control source is stored 0–3 (panel = stored + 1: right pedal / left pedal / Button 3 / Button 4), and P30 shift-limit option is stored panel − 1 in `SNSSRTG` bits 4–6 (doubled in the arpeggiator's `ARSHFOP` vector index), each with validation ranges, factory cross-checks, and 3-value round-trip rows — derived from the v3.0 firmware source (`SVALGET`/`SVALSTO`/`SVALVAL`, `MVTOSU`/`MVFRSU`).
