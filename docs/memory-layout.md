# MIDIBoard memory layout

Byte-level map of the MIDIBoard's battery-backed setup memory, derived from the v3.0
firmware source: local clone of `seanrutsch/MIDIBoard_Source`, commit
`2989d478d835519c086bbd2be20bcbd3896b9875` (v3.0). Offsets are relative to the region
base `$2000` unless labeled "absolute" ($2000 + offset).

Every fact carries one evidence tag (plan index, "Evidence levels"):

| Tag | Meaning here |
| --- | --- |
| `hw` | Confirmed on a real unit (none yet) |
| `src` | Derived from the v3.0 firmware source at the commit above (file + label cited per row) |
| `doc` | Stated only in `docs/editing-capabilities.md` or the manuals |

Firmware source overrides docs; discrepancies are logged in §1.7. Section 1 (this step)
covers region and records only — bit-level value encodings, the checksum algorithm, and
SysEx framing are owned by plan steps 03–10 (§2, §3 and §4 below).

## 1. Region and records (step 02)

### 1.1 The region and its boundaries

| Fact | Value | Tag | Firmware ref (commit `2989d47`) / doc ref |
| --- | --- | --- | --- |
| Region base (`NVRAM`) | `$2000` (long logic board, the shipped variant) | `src`+`doc` | `MIDIBORD.A:407`; doc §2.1 "8192-byte, battery-backed" |
| Region size / end | 8192 bytes, `$2000`–$3FFF inclusive | `src`+`doc` | `MB_IOSUBS.A:MIDUMP,MILOAD`; doc §2.1 |
| Firmware end marker (`ENVRAM`) | `$3FFD`, exclusive — assembler overflow guard and NVRAM self-test bound | `src` | `MIDIBORD.A:408`; `.IFGT *,ENVRAM` in `MB_STORAGE.A`; `MB_DIAGS.A:NVRWTST` |
| Short logic board variant | same layout at base `$4000`, `ENVRAM` `$5FFD`; not shipped (`SHORT = 0`) | `src` | `MIDIBORD.A:218,404-405` |
| v3.x SysEx dump/load | transfers the full 8192 bytes from `NVRAM`; v3 load verified by "exactly NVRAM+8192 written" | `src` | `MB_IOSUBS.A:MIDUMP,MILOAD:176` (framing is step 05) |
| Legacy v2.x SysEx load path | 4096 bytes from `NVRAM`, converted in-firmware to v3.x | `src` | `MB_IOSUBS.A:MLOAD3:188` (refused by the app, step 01 decisions) |
| Legacy cassette dump/reload | 8190 bytes from `NVRAM` (63 records × 130, up to `$3FFD`) | `src` | comment in `MB_STORAGE.A`; `MIDIBORD.A:CRECSIZ` (reference only) |
| Factory marker `"KMSI"` (`KMSIID`) | written by factory restore (diag #9) | `src` | `MB_STORAGE.A:KMSIID`; `MB_DIAGS.A:RESTORC` (offset in §1.2) |
| Checksum (`NVRCSUM`) | circular carry sum of all region bytes before it; algorithm is step 04 | `src` | `MB_STORAGE.A:NVRCSUM`; `MB_MISCSUBS.A:NVRCKSG` (offset in §1.2) |
| Unused tail (no firmware owner) | 76 bytes after the checksum; transmitted by SysEx, not covered by the checksum (`NVRCKG0` stops at `NVRCSUM`) | `src` | §1.2 arithmetic; `MB_MISCSUBS.A:NVRCKG0` |

The firmware's `ENVRAM = $3FFD` is an exclusive end used by the assembler guard and the
self-test; the SysEx path and doc §2.1 use the full 8192-byte page $2000–$3FFF. All real
data ends at `$3FB3`, so every boundary is satisfied (§1.7).

### 1.2 Records: offsets and sizes (one row per fact)

Record sizes are the assembler deltas in `MB_STORAGE.A` (e.g. `SETUPE - SETUPS = 18`);
counts are constants in `MIDIBORD.A`. Sections stack in declaration order.

| Item | Start offset from $2000 | Absolute start | Size | Tag | Firmware ref (commit `2989d47`) / doc ref |
| --- | --- | --- | --- | --- | --- |
| Bin bank 1 (10 setup numbers) | $0000 (0) | $2000 | 10 | `src`+`doc` | `MB_STORAGE.A:BANKS`; `MB_EDIT.A:BINADR,1380` |
| Bin bank 2 | $000A (10) | $200A | 10 | `src`+`doc` | as above (bank stride 10) |
| Bin bank 3 | $0014 (20) | $2014 | 10 | `src`+`doc` | as above; doc §3.7 |
| Master param MP1 (`MRSCHAN`, remote setup-change channel) | $001E (30) | $201E | 1 | `src`+`doc` | `MB_STORAGE.A:MRSCHAN`; doc §4.3 |
| Master param MP2 (`MSYSXID`, SysEx unit ID) | $001F (31) | $201F | 1 | `src`+`doc` | `MB_STORAGE.A:MSYSXID`; doc §4.3 |
| Setups (99 records of 18 bytes) | $0020 (32) | $2020 | 99 × 18 = 1782, ends $2715 | `src`+`doc` | `MB_STORAGE.A:SETUPS..SETUPE`; `MIDIBORD.A:NSETUPS` |
| MIDI lists, main bank (10 records of 30 bytes) | $0716 (1814) | $2716 | 300, ends $283F | `src`+`doc` | `MB_STORAGE.A:MLISTS..MLISTE`; `MIDIBORD.A:NMLISTS,NMLBYTS` |
| MIDI lists, auxiliary "A" bank (10) | $0842 (2114) | $2842 | 300, ends $296D | `src`+`doc` | second group after the first in `MB_STORAGE.A`; doc §2.1 |
| Arpeggiator note lists (specialized MIDI-list variant) | same offsets as their list slot, main $2716 or aux $2842 | — | 30 (27 used fields, §1.5) | `src`+`doc` | `MB_ARPPEG.A:ARCAPTR`; doc §4.5 (distinguished by MLCHAN = 99) |
| Instruments, main bank (89 records of 32 bytes) | $096E (2414) | $296E | 89 × 32 = 2848, ends $348D | `src`+`doc` | `MB_STORAGE.A:INSTRS..INSTRE`; `MIDIBORD.A:NINSTR` |
| Instruments, auxiliary "A" bank (89) | $148E (5262) | $348E | 2848, ends $3FAD | `src`+`doc` | second group after the first in `MB_STORAGE.A`; doc §2.1 |
| Factory marker `KMSIID` ("KMSI") | $1FAE (8110) | $3FAE | 4, ends $3FB1 | `src` | `MB_STORAGE.A:KMSIID` |
| Checksum `NVRCSUM` (covers all bytes before it) | $1FB2 (8114) | $3FB2 | 2, ends $3FB3 | `src` | `MB_STORAGE.A:NVRCSUM`; `MB_MISCSUBS.A:NVRCKSG` |
| Unused tail (no label in firmware) | $1FB4 (8116) | $3FB4 | 76, ends $3FFF | `src` | §1.2 arithmetic; no reference in source |

Arithmetic: 30 + 2 + 1782 + 300 + 300 + 2848 + 2848 + 4 + 2 = **8116** used bytes;
unused tail = 8192 − 8116 = **76**; total = 8192, exactly the region (§1.1). Cross-checks:
last used byte `$3FB3 < ENVRAM $3FFD` (assembler guard passes); the cassette range
(`NVRAM..$3FFD`, 8190 bytes) is a superset of all data; SysEx covers the whole page.

The doc's "48-parameter" instrument and "30-parameter / 27 arp fields" list records
(doc §2.1) count *logical* parameters; the byte sizes above (32 / 30 bytes) are what the
firmware stores and are authoritative.

### 1.3 Bank layout (main vs auxiliary "A")

Instruments and MIDI lists each exist in **two identical-format groups**: main (no
prefix) and auxiliary (display prefix "A", selected with SHFT-BANK2; doc §2.1). Each
group is one contiguous block of records, with the auxiliary block immediately after the
main one:

- Instruments: main @ $296E, auxiliary @ $348E (each 89 × 32).
- MIDI lists: main @ $2716, auxiliary @ $2842 (each 10 × 30).

The firmware treats both groups as one number space: `MB_MISCSUBS.A:SETIADR` re-maps an
auxiliary instrument number by subtracting `#129-90` (so 1–89 and A1–A89 become
contiguous indices 0–177) before multiplying by the record size; `SETLADR` does the
same for lists (`#90`, then auxiliary `#118`). The bank is carried in the setup's
item-reference byte (bit 7, §1.4) and in the display ("A" prefix).

Separate from these groups are the **bin banks** at the start of the region (§1.2):
bank *b* (displayed 1–3), bin *j* (0–9) is one byte at `$2000 + (b−1)×10 + j`, holding a
0-origin setup number (the display adds 1; `MB_EDIT.A:BINADR, BNKEFB`). Bin bytes are
setup shortcuts only — no parameters.

Padding / unused bytes: the only padding in the region is the 76-byte tail after
`NVRCSUM` ($3FB4..$3FFF, §1.2). There is no inter-record padding — every section starts
where the previous one ends.

### 1.4 Setup item-reference encoding (bank + number + A flag)

Each setup's `SINSTRS` field holds 8 reference bytes, one per positional item slot
(doc §2.2). Encoding (`MB_STORAGE.A:SINSTRS` comment + `MB_MISCSUBS.A:INSCLSS`):

| Bits | Meaning |
| --- | --- |
| whole byte `0x00` | empty slot (NULL) |
| bit 7 | bank: `1` = auxiliary "A" group, `0` = main |
| bits 6–0 = 1..89 | instrument (A-prefixed if bit 7 set: A1–A89 = `$81..$D9`) |
| bits 6–0 = 90..99 | MIDI list (A-prefixed if bit 7 set: A90–A99 = `$85A..$863`) |

`INSCLSS` classifies a non-zero byte: bit 7 selects the group, then `<90` = instrument
else list (the auxiliary thresholds `218`/`227` are the bit-7 forms of 90/99). The
display number is `value & $7F`. Value *ranges* (e.g. channel 0–origin) are step 03;
only the classification structure is documented here.

### 1.5 Intra-record byte layouts (field offsets within each record)

Byte field names/offsets only; bit-level value encodings are step 03.

**Setup (18 bytes)** — `MB_STORAGE.A:SETUPS..SETUPE`:

| Offset | Field (firmware label) | Contents |
| --- | --- | --- |
| +0..+7 | `SINSTRS` | 8 item references (§1.4) |
| +8 | `SLOSPLT` | low split point (scan-sequence key number) |
| +9 | `SHISPLT` | high split point |
| +10 | `SATKREL` | nibble-packed: attack (high), release (low) — sliders P10/P11 |
| +11 | `STOUPRS` | nibble-packed: touch (high), pressure-sens (low) — P12/P13 |
| +12 | `SNSSRTG` | note-shift sign/option (bits 4–7), retrigger setting (P14, bits 0–3) |
| +13 | `SNSAGAS` | gliss (bit 7), play order, note-shift magnitude — arp params |
| +14 | `SREGLCM` | latch control source, latch mode, region — arp params |
| +15 | `SATEMPO` | arpeggiator tempo source/rate — arp param |
| +16 | `SDURVEL` | note duration (bits 0–4), velocity source (bits 5–7) — arp params |
| +17 | `SSHFLMT` | note-shift limit (bits 0–6) — arp param |

**Instrument (32 bytes)** — `MB_STORAGE.A:INSTRS..INSTRE`:

| Offset | Field (firmware label) | Contents |
| --- | --- | --- |
| +0 | `IMCHAN` | MIDI channel (bits 0–3) + number of channels, mono mode (bits 4–7) |
| +1 | `IPROG` | program (patch) number, 0 = none |
| +2 | `ITRANSP` | transpose value (−99..+99) |
| +3 | `IVELWMD` | wheel modes (bits 0–3) + velocity option (bits 4–6) |
| +4 | `IFXDVEL` | fixed velocity (bits 0–6) + poly pressure flag (bit 7) |
| +5 | `IMONOPD` | mono pressure destination (bits 0–6) + A-N-O flag (bit 7) |
| +6..+9 | `ILWHLPD`, `IRWHLPD`, `ILWHLSD`, `IRWHLSD` | left/right wheel primary/secondary destinations + mode flags, 1 byte each |
| +10..+13 | `ISLDRA`, `ISLDRB`, `IGASA`, `IGASB` | slider A/B, gas pedal A/B destinations + region flags, 1 byte each |
| +14..+17 | `IBDEST` | buttons 1–4 destinations, 1 byte each |
| +18..+21 | `IBOFVAL` | buttons 1–4 off values + mode bits, 1 byte each |
| +22..+25 | `IBONVAL` | buttons 1–4 on values + flag bits, 1 byte each |
| +26..+31 | `ILPDEST`, `ILPVOFV`, `ILPVONV`, `IRPDEST`, `IRPVOFP`, `IRPVONP` | left/right piano pedal destination, off value, on value (velocity/pressure map bits), 1 byte each |

**MIDI list (30 bytes)** — `MB_STORAGE.A:MLISTS..MLISTE`:

| Offset | Field (firmware label) | Contents |
| --- | --- | --- |
| +0 | `MLCOUNT` | count of active bytes/notes in the list, 0 = empty |
| +1 | `MLCHAN` | channel modifier 0–16, **or 99 = arpeggiator note list** |
| +2..+29 | `MLBYTS` (28) | MIDI message bytes, or arp note-list payload below |

**Arpeggiator note list variant (`MLCHAN` = 99)** — `MB_ARPPEG.A:ARCAPTR`:

| Offset | Contents |
| --- | --- |
| +0 | number of currently active notes (latched and unlatched) |
| +1 | `99` (note-list designator) |
| +2..+17 | 16 MIDI key numbers (scan-sequence key # + 21) if active, else 0 |
| +18 | most recent velocity (`ARMRVEL`) |
| +19..+26 | raw key velocities, 2 keys per byte (left nibble first) |
| +27..+29 | not used (zeroed on save) |

That is the doc §4.5 "27 fields" (1 + 1 + 16 + 1 + 8); the remaining 3 bytes are
unused. A normal list keeps `MLCOUNT` active message bytes in `+2..`; the payload
*encodings* are step 03.

### 1.6 Index → offset formulas and worked examples

All offsets from the region base `$2000`; record strides are §1.2 sizes (setup 18,
instrument 32, list 30).

- Setup *n* (1–99): `offset = $0020 + (n−1)×18`
- Instrument *k* main (1–89): `offset = $096E + (k−1)×32`; auxiliary A*k*: `offset = $148E + (k−1)×32`
- MIDI list *m* main (90–99): `offset = $0716 + (m−90)×30`; auxiliary A*m*: `offset = $0842 + (m−90)×30`
- Master params: MP1 @ $201E, MP2 @ $201F (fixed)
- Bin bank *b* (1–3), bin *j* (0–9): `offset = (b−1)×10 + j`

Worked examples (absolute offsets):

| Record | Formula evaluation | Absolute start | Absolute span |
| --- | --- | --- | --- |
| Setup 1 | $2020 + 0×18 | $2020 | $2020..$202F |
| Setup 99 | $2020 + 98×18 = $2020+$06E4 | $2704 | $2704..$2715 |
| Instrument 1 (main) | $296E + 0×32 | $296E | $296E..$298D |
| Instrument 89 (main) | $296E + 88×32 = $296E+$0B00 | $346E | $346E..$348D |
| Instrument A89 (aux) | $348E + 88×32 = $348E+$0B00 | $3F8E | $3F8E..$3FAD |
| List 1 (number 90, main) | $2716 + 0×30 | $2716 | $2716..$2735 |
| List 99 (main) | $2716 + 9×30 = $2716+$010E | $2824 | $2824..$283F |
| List A99 (aux) | $2842 + 9×30 = $2842+$010E | $2950 | $2950..$296D |

### 1.7 Discrepancy log (doc vs source)

- **Setup record is 18 bytes, not the 17 suggested by the scratch buffer.**
  `SETUPE - SETUPS = 8 + 10 = 18` (`MB_STORAGE.A`); every stride use — copy loops in
  `MB_XPCMSUBS.A:MVTOSU/MVFRSU`, restore loop in `MB_DIAGS.A:RESTOR6` — and the factory
  ROM data (`MB_SETUPS.A:FASETUP/FLSETUP`, 18 bytes per entry) confirm 18. The scratch
  working copy `SETUP0` is declared `*=*+ 17` (`MB_STORAGE.A:289`) with a "17 BYTE
  SETUP" comment, and `MVTOSU` functionally writes byte +17 (`SSHFLMT`) at
  `SETUP0+17`, overlapping the first byte of `INSTR0` — an off-by-one in the
  firmware's *scratch* declarations only. The NVRAM record is unambiguously 18 bytes;
  nothing in this document depends on the scratch size.
- **Region end: `$3FFD` vs $3FFF.** Firmware `ENVRAM = $3FFD` (exclusive end for the
  assembler guard and self-test) vs doc §2.1 "8192-byte region $2000–$3FFF". The v3.x
  SysEx path transfers exactly 8192 bytes, so the doc's statement is correct for what
  the app will read/write; `ENVRAM` is a conservative firmware boundary. Both are
  recorded in §1.1; not a contradiction.

## 2. Stored-vs-panel encodings (steps 03–06)

Section 1 fixed *where* each record and field lives; section 2 fixes what the bytes
mean. Each subsection documents one parameter's value encoding: stored range, panel
(display/entry) range, and the conversion in both directions. Only tempo is specified
here; P20/P21/P22/P30, MIDI-destination offsets, and the consolidated sweep/round-trip
table are steps 04–06.

### 2.1 Tempo (P26): Setup record byte +15, `SATEMPO`

Setup parameter P26 (arpeggiator tempo source / rate) is the one setup field whose
stored byte is a **code** rather than the displayed value: sources 1–14 and fixed
tempos 40–999 bpm all map into one byte, the fixed part on a piecewise scale. Setup
record offset +15 (§1.5), field label `SATEMPO` (`MB_STORAGE.A:502`).

**Storage flow.** The code byte is stored verbatim — no nibble packing, unlike the
neighboring arp fields (§1.5): save writes it as-is (`MB_XPCMSUBS.A:MVTOSU`,
`LDA ARTEMPO; STA SATEMPO`) and recall loads it as-is (`MVFRSU`). Conversion to/from
bpm happens only at the panel boundary: display via `DISATPO`
(`MB_DISPSUBS.A:129`), keypad entry via `INPATPO` (`MB_MATHSUBS.A:118`).

| Fact | Value | Tag | Firmware ref (commit `2989d47`) / doc ref |
| --- | --- | --- | --- |
| Stored byte | one full byte holding the code; sources and fixed tempos share it | `src`+`doc` | `MB_STORAGE.A:SATEMPO`; doc §4.1 P26 |
| Editable codes | 0–13 (sources) and 20–255 (fixed); 14–19 reserved, never written by the editor | `src`+`doc` | `MB_LDSTSUBS.A:SVLV18`; doc §4.1 "1–14, or fixed 40–999 bpm" |
| Fixed scale | piecewise: code 20–80→40–100 (×1), 81–155→102–250 (×2), 156–205→255–500 (×5), 206–254→510–990 (×10), 255→shown as 999 | `src`+`doc` | `MB_MATHSUBS.A:592-595`; doc §4.1 tempo note |
| Top code | 255 = internal 1000 bpm, displayed as 999 | `src`+`doc` | `MB_MATHSUBS.A:ECODTPO`; doc §4.1 "999" |

**Piecewise scale.** The firmware table behind both directions
(`MB_MATHSUBS.A:592-595`): coded breakpoints `DCODTT1 = 20,80,155,205`, base tempos
`DCODTT2/3 = 40,100,250,500` bpm, step multiples `DCODTT4 = 1,2,5,10`.

| Segment | Coded byte range | Panel bpm (decoded) | Decode formula | Tag |
| --- | --- | --- | --- | --- |
| Sources | 0–13 | — (panel shows source number = code + 1: Slider A, Slider B, Pedal 1/2, MIDI clock) | `panel = code + 1` (no bpm; sources are dynamic) | `src`+`doc` |
| Reserved | 14–19 | — (editor cannot produce; display would show code + 1 = 15–20) | — (never decoded as a tempo or source by the editor path) | `src` |
| F1 | 20–80 | 40–100, step 1 | `bpm = 40 + (code − 20) × 1` | `src`+`doc` |
| F2 | 81–155 | 102–250, step 2 | `bpm = 100 + (code − 80) × 2` | `src`+`doc` |
| F3 | 156–205 | 255–500, step 5 | `bpm = 250 + (code − 155) × 5` | `src`+`doc` |
| F4 | 206–255 | 510–990, step 10; code 255 shown as 999 | `bpm = 500 + (code − 205) × 10` (code 255 → internal 1000, shown as 999) | `src`+`doc` |

Source *semantics* (panel 1–4 = Slider A, Slider B, Pedal 1/2 — dynamic; panel 5–13
= external MIDI clock at 96/48/24/12/8/6/4/3/2 clocks per beat; 14 = external clock,
1 cpb) is runtime behavior, not part of the stored encoding: sources store no bpm at
all. Tag `src` (`MB_ARPPEG.A:ARCTPO`, table `ARCTMT7`) + doc §4.1 P26 sources.

**Decode (coded byte → panel).** `DCODTPO` (`MB_MATHSUBS.A:560`) plus the display
special case in `DISATPO`:

```text
decode(code):                                     # code = SATEMPO byte, 0-255
    if code < 20:                                # sources (and the reserved 14-19)
        return source = code + 1                 # panel shows 1-20; 15-20 are reserved
    i = largest index with code >= [20, 80, 155, 205][i]    # table search
    bpm = [40, 100, 250, 500][i] + (code - [20, 80, 155, 205][i]) * [1, 2, 5, 10][i]
    return 999 if bpm == 1000 else bpm           # code 255 is internally 1000
```

`DCODTPO`'s table search assumes its input is 20–255 and underflows below 20, so the
firmware never calls it for codes < 20; an app decoding a dump must special-case
codes 14–19 as reserved/invalid rather than presenting them as sources 15–20.

**Encode (panel entry → coded byte).** `INPATPO` + `ECODTPO`
(`MB_MATHSUBS.A:528`):

```text
encode(entry):                                   # entry = keypad value, 0-999 (DECI16)
    if entry < 15:                              # tempo sources
        return entry - 1 if entry >= 1 else error(54)    # 1-14 -> code 0-13; 0 rejected
    if entry < 40:                              # 15-39 (15-19 reserved; 20-39 below minimum)
        error(54)                               # invalid setup parameter, re-enter
    i = largest index with entry >= [40, 100, 250, 500][i]
    n = entry - [40, 100, 250, 500][i]
    step = [1, 2, 5, 10][i]
    return [20, 80, 155, 205][i] + floor((n + step/2) / step)    # round-half-up
```

Rounding is half-**up**: `ECODTPO` adds ½ the step (integer) before integer-dividing,
so a value exactly midway between two representable tempos rounds to the *higher*
one. The display then re-shows the rounded value: entering 101 stores code 81 and
shows 102; entering 995–999 stores code 255 and shows 999. Only representable panel
values (integers 40–100; even 102–250; multiples of 5 in 255–495 plus the boundary
values 100/250/500; multiples of 10 in 510–990; and 999) round-trip exactly.

**Boundary and out-of-range behavior.**

- **Decode:** every code 20–255 decodes; the only displayed-vs-internal mismatch is
  code 255 (1000 → shown as 999). Codes 14–19 are reserved: the panel would show
  them as "sources" 15–20, but the editor can never write them — an app must report a
  stored 14–19 as invalid/reserved, not as a source. Tag `src` (`DISATPO`,
  `DCODTPO`).
- **Encode (keypad entry):** 0 → error 54; 1–14 → source codes 0–13 exactly;
  15–39 → error 54 (re-enter); 40–999 → the rounded code above. Tag `src`
  (`INPATPO`).
- **± buttons:** increment/decrement the *coded byte* (setup-parameter-edit
  `MB_EDIT.A:SUPEVI`; immediate-access `MB_IMMEDACC.A:AIMTMD`/`AIMTMI`), validated by
  `SVLV18`, which accepts only 0–13 ∪ 20–255 — so stepping up from source 14 (code
  13) lands on code 20 = 40 bpm, and stepping down from 40 bpm lands back on source
  14. Within a fixed segment, ±1 code moves the tempo by that segment's step
  (1/2/5/10 bpm) — the "scrolling steps" of doc §4.1. Tag `src`+`doc`.

**Round-trip table.** Every row satisfies both pseudocodes above (verified across the
full code/entry space); hex is the stored byte.

| Panel | Coded (dec) | Coded (hex) | Segment / note |
| --- | --- | --- | --- |
| 1 (source, Slider A — factory default) | 0 | $00 | sources: min |
| 5 (source, MIDI clock 96 cpb) | 4 | $04 | sources: interior |
| 14 (source, MIDI clock 1 cpb) | 13 | $0D | sources: max |
| — (reserved; editor rejects entry 15–39) | 14–19 | $0E–$13 | reserved gap |
| 40 | 20 | $14 | F1 min (exact) |
| 60 | 40 | $28 | F1 interior (exact) |
| 100 | 80 | $50 | F1 max (boundary; exact) |
| 102 | 81 | $51 | F2 min (boundary; exact) |
| 150 | 105 | $69 | F2 interior (exact) |
| 250 | 155 | $9B | F2 max (boundary; exact) |
| 255 | 156 | $9C | F3 min (boundary; exact) |
| 400 | 185 | $B9 | F3 interior (exact) |
| 500 | 205 | $CD | F3 max (boundary; exact) |
| 510 | 206 | $CE | F4 min (boundary; exact) |
| 800 | 235 | $EB | F4 interior (exact) |
| 990 | 254 | $FE | F4 max below top code (exact) |
| 999 (shown; internal 1000) | 255 | $FF | top code: max |

Rounding examples (panel entry → stored byte → re-shown panel): 101 → 81 ($51) →
102; 249 → 155 ($9B) → 250; 498 → 205 ($CD) → 500; 991–994 → 254 ($FE) → 990;
995–999 → 255 ($FF) → 999. Tag `src` (each row is the output of
`ECODTPO`/`DCODTPO`).

**Cross-check.** Factory Setup 1 stores tempo byte $00 (`MB_SETUPS.A:FASETUP`) =
source 1 (Slider A), the doc §4.1 default. Tag `src`+`doc`.

**Runtime note.** The arpeggiator clock does *not* use `DCODTPO`: `ARCTPO`
(`MB_ARPPEG.A:1806`) maps codes 14–255 directly to timer counts via its own breakpoint
table (treating the code as a "position" on a ≈34–1000 bpm scale), and codes 4–13
select external MIDI clock rates. The stored byte is an opaque code to the timing
engine; the app must preserve it verbatim in memory and convert only at the panel
boundary. Tag `src`.

**Discrepancy (feeds §5 audit, step 13).** Three stale comments — `MB_STORAGE.A:103`
(ARTEMPO), `MB_EDIT.A:740`, `MB_ARPPEG.A:64` — say tempo is "displayed as 1-16,
40-406". The live `ECODTPO`/`DCODTPO` tables (1–14 sources; 40–999 displayed) and
doc §4.1 contradict them; the code tables win (they are what v3.0 executes). Tag
`src`.
