# Changelog

All notable changes to WebMIDIBoard will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) once releases begin.

## [Unreleased]

### Added

- Initial open source repository structure: README, contribution guide, code of conduct, security policy, changelog, issue and pull request templates, CI linting, and AI/LLM agent guidance (AGENTS.md).
- `docs/editing-capabilities.md`: complete reference for the Kurzweil MIDIBoard's onboard editing capabilities — memory model, edit modes, all parameter ranges and defaults, runtime semantics, persistence formats (SysEx), and validation rules — as design guidance for scaffolding the web application.
- `docs/memory-layout.md` (Section 1): byte layout of the battery-backed setup memory derived from the v3.0 firmware source (`seanrutsch/MIDIBoard_Source` @ `2989d47`) — 8192-byte region at `$2000`–$3FFF, per-record offsets and sizes (99 × 18-byte setups; 2 × 89 × 32-byte instruments; 2 × 10 × 30-byte MIDI lists incl. the arpeggiator note-list variant; 2 master params), main/auxiliary bank stacking, setup item-reference encoding, intra-record byte layouts, and index → offset formulas with worked examples.
