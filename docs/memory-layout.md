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
(display/entry) range, and the conversion in both directions. Tempo (P26) is specified
in §2.1; the simple parameters P20/P21/P22/P30 in §2.2; the MIDI-destination offsets
(step 05) and the consolidated sweep/round-trip table (step 06) follow.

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

### 2.2 Simple setup parameters (P20/P21/P22/P30)

These four are the "simple" setup parameters: small integers with no piecewise scale.
P20/P21/P22 share one record byte, `SREGLCM` (+14); P30 shares `SNSSRTG` (+12)
(§1.5). Every panel boundary passes through the same three services
(`MB_LDSTSUBS.A`): `SVALGET` (value in display units), `SVALSTO` (store from display
units — its header notes "EXCEPT FOR #26 [TEMPO]"), and `SVALVAL` (validate; header:
"CODED UNITS (=DISPLAY UNITS EXCEPT FOR PARAMETER #26)"). The ±-button path `SUPEVI`
(`MB_EDIT.A:812`) is get → ±1 → validate → store in display units; the
immediate-access buttons instead manipulate the working variables directly (e.g.
`AIMLCM` cycles latch mode 0–4 with wrap, `MB_IMMEDACC.A:386`). All facts below are
tagged against firmware commit `2989d47`.

**Shared byte `SREGLCM` (setup +14).** Label: "BITS 6-7=LATCH CONTROL SOURCE, 3-5=
LATCH MODE, 0-2=REGION SELECTOR" (`MB_STORAGE.A:500`). Save packs
`(ARLTCHC << 6) | (ARLTCHM << 3) | ARREGON` (`MB_XPCMSUBS.A:MVTOSU:87`); recall
unpacks in reverse (`MVFRSU:242-252`): `ARREGON = byte & $07`,
`ARLTCHM = (byte >> 3) & $07`, `ARLTCHC = byte >> 6`.

**Shared byte `SNSSRTG` (setup +12).** Label: "BIT 7=SIGN OF NOTE SHIFT AMOUNT,
4-6=NOTE SHIFT OPTION, 0-3=RETRIG SETTING" (`MB_STORAGE.A:496`) — the P30 field is
bits 4–6; bit 7 (shift sign) and the retrigger nibble belong to other parameters.
Save first stores sign|retrigger, then ORs in `ARSHFOP` shifted left 3 bits
(`MVTOSU:58-65`) — the option is kept *doubled* in VRAM (field in bits 1–3), so the
shift lands a single field value in bits 4–6. Recall is the reverse: `LSRN #3`,
`AND #$0E` (`MVFRSU:231-235`).

#### 2.2.1 P20 — Arpeggiator region selection (`SREGLCM` bits 0–2, `ARREGON`)

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | `SREGLCM` bits 0–2 (setup +14) | `src` | `MB_STORAGE.A:500`; §1.5 |
| Stored range | 3-bit field, values 0–7; the editor can write every value | `src` | `MVTOSU:87`/`MVFRSU:243`; `SVALCAT` "(0-7)" |
| Panel range | 0–7, **raw — panel = stored** (no transform; confirmed, not assumed) | `src`+`doc` | `SVLG06`/`SVLS06` both as-is; doc §4.1 P20 "0–7" |
| Validation | 0–7 in display units (fail above 7) | `src` | `SVLV06`, `MB_LDSTSUBS.A:756` |
| Panel semantics | 0 entire kbd (off); 1/4 lower; 2/5 middle; 3/6 upper; 7 entire kbd (on) — bit 2 selects arp on/off at recall | `src`+`doc` | region mask table `ARPPGT1 = $07,$01,$02,$04,$01,$02,$04,$07` (`MB_ARPPEG.A:191`); `MVFRSU:268-270`; doc §4.1 P20 |
| Factory cross-check | FASETUP Setup 1 `SREGLCM` = $C0 → region field 0 (entire kbd, off) | `src`+`doc` | `MB_SETUPS.A:42`; doc §4.1 default 0 |

Conversion both ways is the identity: `panel = field; field = panel`.

| Panel | Field (dec) | Field (hex) | Segment / note |
| --- | --- | --- | --- |
| 0 (entire kbd, off — factory default) | 0 | $0 | min: raw |
| 4 (lower, on) | 4 | $4 | interior: raw |
| 7 (entire kbd, on) | 7 | $7 | max: raw |

#### 2.2.2 P21 — Latch control source (`SREGLCM` bits 6–7, `ARLTCHC`)

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | `SREGLCM` bits 6–7 (setup +14) | `src` | `MB_STORAGE.A:500`; §1.5 |
| Stored range | 2-bit field, values 0–3 — **stored = panel − 1** (display adds 1; store subtracts 1) | `src`+`doc` | `SVLG08` (`INC A`); `SVLS08` (`DEC A`); doc §4.1 P21 "1–4" |
| Panel↔controller mapping | panel 1 = right pedal (stored 0); 2 = left pedal (1); 3 = Button 3 (2); 4 = Button 4 (3) | `src`+`doc` | latch-controller tables `ARPPGT2 = PEDALS0,PEDALS0,BLEDOLD,BLEDOLD`, `ARPPGT3 = $40,$80,$04,$02` (`MB_ARPPEG.A:192-193`); doc §4.1 P21 |
| Validation | 1–4 in display units (fail on zero or above 4) | `src` | `SVLV08`, `MB_LDSTSUBS.A:759` |
| Factory cross-check | FASETUP Setup 1 `SREGLCM` = $C0 → stored 3 = panel 4 (Button 4) | `src`+`doc` | `MB_SETUPS.A:42`; doc §4.1 default 4 |

Decode (stored → panel): `panel = stored + 1` (`SVLG08`). Encode (panel → stored):
`stored = panel − 1` (`SVLS08`).

| Panel | Stored (dec) | SREGLCM high bits (hex) | Segment / note |
| --- | --- | --- | --- |
| 1 (right pedal) | 0 | $00 | min: stored = panel − 1 |
| 3 (Button 3) | 2 | $40 | interior: stored = panel − 1 |
| 4 (Button 4 — factory default) | 3 | $C0 | max: stored = panel − 1 |

#### 2.2.3 P22 — Latch mode (`SREGLCM` bits 3–5, `ARLTCHM`)

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | `SREGLCM` bits 3–5 (setup +14) | `src` | `MB_STORAGE.A:500`; §1.5 |
| Stored range | 3-bit field; the editor writes only 0–4 — values 5–7 are unreachable from any panel path (validator caps at 4) | `src` | `SVLV10`; `AIMLCM`; `SVALCAT` "(0-4)" |
| Panel range | 0–4, **raw — panel = stored** (confirmed: display and store are both as-is) | `src`+`doc` | `SVLG10`/`SVLS10`; doc §4.1 P22 "0–4" |
| Validation | 0–4 in display units (fail above 4) | `src` | `SVLV10`, `MB_LDSTSUBS.A:760` |
| Panel semantics | 0 latching off; 1 latch + overplay; 2 latch + arpeggiation; 3 latch and add; 4 automatic | `src`+`doc` | mode-4 special case (`ARPPEG3`, `MB_ARPPEG.A:168`); doc §4.1 P22 table |
| Factory cross-check | FASETUP Setup 1 `SREGLCM` = $C0 → mode 0 (factory default); Setup 2 $CF → mode 1 | `src`+`doc` | `MB_SETUPS.A:42,55`; doc §4.1 default 0 |

Conversion both ways is the identity: `panel = field; field = panel` (field limited
to 0–4 by the validator even though it is a 3-bit field).

| Panel | Field (dec) | Segment / note |
| --- | --- | --- |
| 0 (latching off — factory default) | 0 | min: raw |
| 3 (latch and add) | 3 | interior: raw |
| 4 (automatic — editor maximum) | 4 | max: raw; field could hold 5–7 in a corrupted dump, but no editor path can write them |

#### 2.2.4 P30 — Limit option at shift limit (`SNSSRTG` bits 4–6, `ARSHFOP`)

P30 has **three** representations. The record field is `SNSSRTG` bits 4–6; the VRAM
working value `ARSHFOP` keeps it *doubled* (field in bits 1–3, so the engine can use
it directly as an even vector index); the panel shows field + 1.

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | `SNSSRTG` bits 4–6 (setup +12) | `src` | `MB_STORAGE.A:496`; §1.5 |
| Stored range (record field) | 3-bit field, values 0–6 — **stored = panel − 1** (see discrepancy below) | `src`+`doc` | `MVTOSU:58-65`; `MVFRSU:231-235`; doc §4.1 P30 "1–7" |
| VRAM representation | `ARSHFOP = field << 1` — even values $00–$0C; `LDX ARSHFOP; JMP (ARNOCYT),X` indexes the 7-entry behavior table with this even value | `src` | `MB_STORAGE.A:107`; `MB_ARPPEG.A:ARNOCYC/ARNOCYT` (823-836) |
| Panel range | 1–7, **stored = panel − 1** (display halves then adds 1; store subtracts 1 then doubles) | `src`+`doc` | `SVLG24` (`LSR A; INC A`); `SVLS24` (`DEC A; ASL A`) |
| Validation | 1–7 in display units (fail on zero or above 7) | `src` | `SVLV24`, `MB_LDSTSUBS.A:788` |
| Panel semantics (engine table) | 1 stop at limit; 2 reset to zero, resume shifting; 3 unipolar bounce (hard); 4 bipolar bounce (hard); 5–7 the soft/floating versions of 2/3/4 | `src`+`doc` | table comments at `ARNOCYT` (`MB_ARPPEG.A:830-836`: ONCE, UNIDIR HARD/BOUNCE HARD/BIDIR BOUNCE HARD, then SOFT variants) — entry numbers equal panel values; doc §4.1 P30 table |
| Factory cross-check | FASETUP Setup 1 `SNSSRTG` = $20 → field 2 = panel 3 (unipolar bounce) | `src`+`doc` | `MB_SETUPS.A:40`; doc §4.1 default **3** |

Decode (stored → panel): `panel = field + 1`, equivalently `(ARSHFOP >> 1) + 1`
(`SVLG24`). Encode (panel → stored): `field = panel − 1` — the editor stores
`(panel − 1) << 1` in `ARSHFOP` (`SVLS24`: `DEC A; ASL A`), and save then shifts the
field into record bits 4–6 (`MVTOSU: ASLN A,3`).

| Panel | Field bits 4–6 (dec) | `ARSHFOP` VRAM (hex) | Engine entry | Segment / note |
| --- | --- | --- | --- | --- |
| 1 (stop at limit) | 0 | $00 | `ARNOC1` ONCE | min: stored = panel − 1 |
| 3 (unipolar bounce — factory default) | 2 | $04 | `ARNOC3` UNIDIR BOUNCE HARD | interior: stored = panel − 1 |
| 7 (bipolar bounce, floating) | 6 | $0C | `ARNOC7` BIDIR BOUNCE SOFT | max: stored = panel − 1 |

**Discrepancy notes (feeds the §5 audit, step 13).**

- **P30 direction is inverted in the step brief.** The step 04 instructions said "stored
  value is panel + 1"; the firmware does the opposite — `SVLS24` is `DEC A; ASL A`
  (stored field = panel − 1) and `SVLG24` is `LSR A; INC A` (display = stored/2 + 1).
  Per the ground rules the firmware source wins. Doc §4.1 (panel 1–7) is consistent
  with stored = panel − 1, so no doc change is needed — only the brief's hint was
  inverted. Tag `src`.
- **Stale comment:** `MB_STORAGE.A:107` labels `ARSHFOP` "(0,2,4,6)" — the valid
  doubled values are $00–$0C (options 1–7 → field 0–6); the comment lists only half
  of them. Tag `src`.
- **Stale comment:** `MB_LDSTSUBS.A:711` (the `SVALVAJ` category-8 entry) reads
  "LATCH CONTROLLER, NOTE SHIFT OPTION" — `SVALCAT` maps P30 to category 24
  (`SVLV24`), so the note-shift-option reference on category 8 is a copy-paste leftover;
  only P21 uses category 8. Tag `src`.

### 2.3 MIDI-destination offset encodings (Instrument P12, P14–P20, P22/P26/P30/P34, P37/P40, P43/P44)

Every continuous source (wheels, sliders, gas pedals, mono pressure) and every switch
source (buttons, piano pedals) can be aimed at a **MIDI-destination parameter**
(doc §5.3, §4.2). All 15 such parameters are **Instrument** parameters; **no Setup
parameter is a MIDI destination** — `SVALCAT` (`MB_LDSTSUBS.A:674`) assigns no
destination category to any of the 30 Setup parameters, matching doc §4.1 (the
Setup's stored-vs-panel offsets are P21/P30 and the coded tempo, §2.1/§2.2).
All facts below are tagged against firmware commit `2989d47`.

Two distinct facts, kept separate throughout this section:

1. **Storage is verbatim.** The editor's get/store services are identity maps and the
   save/recall routines copy bytes as-is, so **stored byte = panel value exactly**
   (doc §5.3: "the memory holds the already-offset panel values").
2. **The ±1 is a logical offset** between the MIDI CC number a user thinks in and
   the stored destination number. The firmware applies it at *send* time: a stored
   value < 122 sends CC `stored − 1`; the Kurzweil-proprietary values 122–128 send
   their special messages with no offset; stored `0` disables the source.

#### 2.3.1 The parameters (all 15, all Instrument)

| Param | Name (doc §4.2) | Record field (§1.5) | Bit 7 of packed byte | VRAM working var (`MB_STORAGE.A`) | Family / editor range |
| --- | --- | --- | --- | --- | --- |
| P12 | Mono pressure destination | `IMONOPD` +5, bits 0–6 | All Notes Off flag (P48) | `AMPDEST` (:375, "0-125") | continuous / 0–125 |
| P14 | Left wheel primary destination | `ILWHLPD` +6, bits 0–6 | mode-send enable (P5/P6) | `ALWPDST` (:376, "0-125") | continuous / 0–125 |
| P16 | Right wheel primary destination | `IRWHLPD` +7, bits 0–6 | mono/poly (P5) | `ARWPDST` (:377, "0-125") | continuous / 0–125 |
| P43 | Left wheel secondary destination | `ILWHLSD` +8, bits 0–6 | omni on (P6) | `ALWSDST` (:378, "0-125") | continuous / 0–125 |
| P44 | Right wheel secondary destination | `IRWHLSD` +9, bits 0–6 | upper region (P9) | `ARWSDST` (:379, "0-125") | continuous / 0–125 |
| P17 | Slider A destination | `ISLDRA` +10, bits 0–6 | middle region (P8) | `ASLDRA` (:380, "0-125") | continuous / 0–125 |
| P18 | Slider B destination | `ISLDRB` +11, bits 0–6 | lower region (P7) | `ASLDRB` (:381, "0-125") | continuous / 0–125 |
| P19 | Control pedal 1 destination (gas A) | `IGASA` +12, bits 0–6 | unused | `AGASA` (:382, "0-125") | continuous / 0–125 |
| P20 | Control pedal 2 destination (gas B) | `IGASB` +13, bits 0–6 | unused | `AGASB` (:383, "0-125") | continuous / 0–125 |
| P22 | Button 1 destination | `IBDEST` +14, whole byte | n/a (whole byte) | `AB1DEST` (:384, "0-128") | discrete / 0–128 |
| P26 | Button 2 destination | `IBDEST` +15, whole byte | n/a (whole byte) | `AB2DEST` (:385, "0-128") | discrete / 0–128 |
| P30 | Button 3 destination | `IBDEST` +16, whole byte | n/a (whole byte) | `AB3DEST` (:386, "0-128") | discrete / 0–128 |
| P34 | Button 4 destination | `IBDEST` +17, whole byte | n/a (whole byte) | `AB4DEST` (:387, "0-128") | discrete / 0–128 |
| P37 | Right piano pedal destination | `IRPDEST` +29, whole byte | n/a (whole byte) | `ARPDEST` (:396, "0-128") | discrete / 0–128 |
| P40 | Left piano pedal destination | `ILPDEST` +26, whole byte | n/a (whole byte) | `ALPDEST` (:397, "0-128") | discrete / 0–128 |

Field labels (bit-7 meanings, "0-6=…" 7-bit fields): `MB_STORAGE.A:534–549`; the
family split and editor ranges come from `VALCAT` (`MB_LDSTSUBS.A:51–90`) — category
8 (P12, P14–P20) and category 10 (P22/P26/P30/P34, P37/P40) — with the same split
the doc lists in §5.3. Tag `src`.

#### 2.3.2 Storage path is verbatim (no transform)

- **Editor get/store.** `VALG08`/`VALS08` (continuous, `MB_LDSTSUBS.A:307/541`) and
  `VALG10`/`VALS10` (discrete, :315/550) return/store the working variable
  **untransformed** — header: "UNITS OF VALUE TO BE STORED ARE DISPLAY (USER) UNITS".
  No ±1 anywhere at the panel boundary. Tag `src`.
- **Validators.** `VALV08` (:173) accepts 0–125 (category 8); `VALV10` (:177)
  accepts 0–128 (category 10). Tag `src`.
- **Save.** `MVFRAI` (`MB_XPCMSUBS.A:459`) copies the working vars `AFXDVEL`–`AGASB`
  into record bytes `IFXDVEL`–`IGASB`, OR-ing in bit-7 flag bits — destination bits
  0–6 pass through **as-is**; the four button destinations are copied "AS-IS (RANGE
  0-128)"; pedal destinations likewise. Tag `src`.
- **Recall.** `MVTOAI` (:291) is the exact inverse (strips bit 7, restores working
  vars verbatim). Tag `src`.

#### 2.3.3 Offset rules and conversion (both ways)

The logical destination space, against the stored byte:

- `0` = **off** — source disabled; every send path skips zero (`BEQ` in the
  per-source scans `MB_PLAY.A:OC08–OC12`, `PPSEND`/`BUSEND`).
- `1–121` = plain control change; sent CC number = **stored − 1** (`GCCDEST`:
  `TXA; DEC A`, "CONVERT TO TRUE MIDI CONTROL NUMBER, 0-120"). E.g. volume (CC 7)
  is stored 8 — the doc §5.3 "enter 8" rule.
- `122–125` = Kurzweil channel messages, **no offset** (§2.3.4 table).
- `126–128` = Kurzweil system-real-time one-shots, **no offset** — reachable on the
  discrete family only (the editor caps continuous sources at 125).
- Plain CC **121 is unreachable**: stored 122 is pitch bend, so no destination
  sends CC 121 (GCCDEST/SWTSEND headers: "CAN'T SEND 121"). Tag `src`+`doc`.

```text
encode(logical):   # app model -> stored byte (family: continuous max 125, discrete max 128)
    if logical == OFF:          return 0            # source disabled, nothing sent
    if 122 <= logical <= 128:   return logical      # Kurzweil special, stored as-is
    if 0 <= logical <= 120:     return logical + 1 # CC N is stored as destination N+1
    if family == continuous:    invalid             # 126-128 not writable on continuous sources

decode(stored):    # stored byte -> app model (family as above)
    if stored == 0:             return OFF
    if family == continuous:    assert stored <= 125   # editor cap; reject 126-127 found in dumps
    if family == discrete:      assert stored <= 128
    if 122 <= stored <= 128:    return stored         # Kurzweil special, as-is
    if 1 <= stored <= 121:      return stored - 1   # sends CC stored-1
```

#### 2.3.4 Runtime send paths (what the stored value means on the wire)

**Continuous sources** — `GCCDEST` (`MB_SENDSUBS.A:214`). Stored < 122 sends one CC
message (status `$B0|ch`, data byte = source value >> 1, `LSR A`). Pots are native
8-bit (0–255), so the shift yields the full 7-bit CC range. Destination **7 (data
entry)** additionally sends a second byte carrying the value's LSB — the doc §5.3
"8-bit quirk": slaves see a change only after ≥2 increments. Tag `src`+`doc`.

**Switch sources** — `SWTSEND` (:389). Stored ≥ 126 → system-real-time one-shot
(§5.3/§5.4); stored ≤ 125 → value doubled first (`ASL A`) then `GCCDEST`, so a
0–127 on/off value round-trips unchanged. Pedals scan active instruments in
`PPSEND` (:310), buttons in `BUSEND` (:340); both skip stored 0. Tag `src`.

**Special values (no offset):**

| Stored | Function | Message sent (per `GCCDEST`/`SWTSEND` header comments) |
| --- | --- | --- |
| 122 | Pitch bend (bipolar) | `$E0` + MSB/LSB remapped: raw 0 → $00:$00, 128 → center $40:$00, 255 → $7F:$80 |
| 123 | Channel pressure | `$D0` + raw value byte |
| 124 | Pitch bend up (unipolar) | `$E0` remapped: raw 0 → $40:$00, 128 → $60:$00 |
| 125 | Pitch bend down (unipolar) | `$E0` remapped: raw 0 → $40:$00, 128 → $20:$00 |
| 126–128 | Sequencer Start / Continue / Stop — **switch destinations only** | system-real-time `$FA`/`$FB`/`$FC`, sent **only if value ≥ $40** ("on"); nothing when the value is "off" |

Tag `src`.

#### 2.3.5 Round-trip rows (one table per distinct rule)

Two rules exist: **Rule A** — continuous family, editor range 0–125 (P12, P14–P20,
P43/P44); **Rule B** — discrete family, editor range 0–128 (P22/P26/P30/P34,
P37/P40). Both share the same conversion (stored = panel verbatim; logical ±1 below
122); they differ only in which special values are reachable.

##### Rule A — continuous destinations (stored 0–125)

| Panel | Stored (dec) | Logical / what is sent | Segment / note |
| --- | --- | --- | --- |
| 0 (no response — factory for sliders/gas) | 0 | off; nothing sent | min: verbatim, no offset |
| 8 (volume) | 8 | CC 7; sent value = pot position >> 1 | interior: logical CC N ↔ stored N+1 |
| 123 (channel pressure) | 123 | channel pressure, no offset | special: Kurzweil as-is |
| 125 (editor maximum) | 125 | pitch bend down, no offset | max: special value is the editor maximum |

##### Rule B — discrete destinations (stored 0–128)

| Panel | Stored (dec) | Logical / what is sent | Segment / note |
| --- | --- | --- | --- |
| 0 (no response — factory for buttons 2–4) | 0 | off; nothing sent | min: verbatim, no offset |
| 65 (sustain pedal) | 65 | CC 64; on/off value (0–127) round-trips unchanged | interior: logical CC N ↔ stored N+1 |
| 128 (sequencer Stop) | 128 | `$FC` one-shot if value ≥ $40; nothing otherwise | max: special, as-is (reachable on this family only) |

#### 2.3.6 Factory cross-checks (factory instrument #1, `FAINSTR`, `MB_SETUPS.A:202`)

| Param | Stored (factory, with source comment) | Sent / logical | Doc §4.2 default |
| --- | --- | --- | --- |
| P12 mono pressure | 123 (`$00+123`, "MONO PRESSURE TO CHANNEL PRESSURE") | channel pressure (no offset) | 123 ✓ |
| P14 left wheel | 122 (`$80+122`, "LEFT WHEEL TO PITCH BEND") | pitch bend (no offset) | 122 ✓ |
| P16 right wheel | 2 (`$80+2`, "RIGHT WHEEL TO MIDI 1 (MODULATION)") | CC 1 modulation (= stored − 1) | 2 ✓ |
| P43 left wheel secondary | 0 (`$00+0`) | off | 0 ✓ |
| P44 right wheel secondary | 3 (`$80+3`, "RIGHT WHEEL SECONDARY=BREATH") | CC 2 breath (= stored − 1) | 3 ✓ |
| P17/P18 sliders, P19/P20 gas pedals | 0 (`$80+0` / `0`) | off | 0 ✓ |
| P22 Button 1 | 8 ("BUTTON 1=VOLUME") | CC 7 volume (= stored − 1) | 8 ✓ |
| P26/P30/P34 Buttons 2–4 | 0 | off | 0 ✓ |
| P37 right pedal | 65 ("RIGHT PEDAL TO MIDI 64 (SUSTAIN)") | CC 64 sustain (= stored − 1) | 65 ✓ |
| P40 left pedal | 67 ("LEFT PEDAL TO MIDI 66 (SOSTENUDO)") | CC 66 sostenuto (= stored − 1) | 67 ✓ (doc's correction of the manual's 68) |

Every nonzero factory destination satisfies *sent CC = stored − 1*; the two
Kurzweil defaults (122, 123) confirm the no-offset special range. Tag `src`+`doc`.

**Discrepancy notes (feeds the §5 audit, step 13).**

- **Doc §4.2 P14 overstates the continuous range.** It lists "0, 1–125 (offset) +
  Kurzweil-proprietary 122–128", but the editor validator for continuous destinations
  is `VALV08` (accepts 0–125, `MB_LDSTSUBS.A:173`): values 126–128 (sequencer
  one-shots) are unreachable on wheels/sliders/gas/mono-pressure. Only the discrete
  family (buttons, pedals) can store 126–128; for continuous sources the reachable
  Kurzweil specials are 122–125. Tag `src`.
- **Doc §5.3 "MIDI Specification destinations (0–121)" vs CC 121.** Plain control
  changes reachable are CC 0–120 only: `GCCDEST` decrements to "TRUE MIDI CONTROL
  NUMBER, 0-120" and the SWTSEND header marks destinations 97–121 "UNDEFINED …
  (CAN'T SEND 121)" — stored 122 is pitch bend, so CC 121 has no destination.
  Tag `src`.
- **Doc §5.3 "may need +1" is never optional in v3.** Every stored value < 122
  sends `stored − 1` (`GCCDEST`: `DEC A`); no path exists that sends CC = stored
  for a plain destination. The +1 applies to all of destinations 1–121. Tag `src`.
- **Record field labels allow up to 127.** Continuous destination fields are labeled
  "0-6=" (7-bit, `MB_STORAGE.A:534–542`) while the editor writes 0–125 and the VRAM
  comments say "0-125": a corrupted or hand-edited SysEx dump could hold 126–127 in
  a continuous field (or any byte in a pedal/button field). The app should validate
  on read against the per-family editor range (≤125 continuous / ≤128 discrete)
  and reject the rest. Tag `src`.
- **Doc §4.2 P37/P40 "same as P14" conflates the two editor ranges.** Pedals use
  category 10 (`VALV10`, 0–128 incl. sequencer one-shots); wheels use category 8
  (`VALV08`, 0–125). The pedal range matches P14's *documented* text (which lists
  122–128) but not P14's *editor* range. Tag `src`.

### 2.4 Sweep and consolidated table (step 06)

This section sweeps every firmware routine that **loads or stores** a Setup,
Instrument, Master, or list record — looking for stored-vs-panel transforms not
already documented in §2.1–§2.3 — then consolidates the result into
per-group transform subsections, a single consolidated encoding table that
covers every parameter id exactly once (Pass C), and a master round-trip
index (Pass D). All firmware references are to commit `2989d47` of
`MIDIBoard_Source/src/`.

**Scope.** In scope: the record compress/expand pair (`MB_XPCMSUBS.A`), the
panel parameter layer (`MB_LDSTSUBS.A`: `VAL*` instrument, `SVL*` setup),
addressing (`MB_MISCSUBS.A`), the edit/save flows (`MB_EDIT.A`,
`MB_IMMEDACC.A`), power-up init (`MB_INIT.A`), the SysEx bulk paths
(`MB_IOSUBS.A`), factory restore (`MB_DIAGS.A:RESTOR*`), the arpeggiator
note-list capture (`MB_ARPPEG.A:ARCAPTR`), and the legacy cassette path
(`MB_CASSETTE.A`). Out of scope: playback/VRAM consumers (`MB_PLAY.A`,
`MB_TOUCHC.A`, `MB_SENDSUBS.A`) which decode already-loaded values rather
than records; the NVRAM checksum (`NVRCKSG`/`NVRCKSC`) owned by step 07; and
the v2.x→v3.x converter `MLOAD3`/`NVRCVRT` owned by step 08 (it is noted in
the log row but not transformed here). Factory ROM data (`MB_SETUPS.A`:
`FASETUP`/`FLSETUP`/`FAINSTR`/`FLINSTR`) is the *source* of §1.5 field
contents, not a load/store routine.

#### 2.4.1 Sweep log

One row per routine, grouped into batches of ≤3; each batch is examined in one
carry-over commit. "Touched" names the record kind(s) and direction at the
NVRAM or panel boundary. Status: `todo` → `done (note)` as each batch is
examined (§2.4.1 is updated in place; see §2.4.2 for the resulting transforms).

| # | routine / file:lines | records touched | status |
| --- | --- | --- | --- |
| — | **Batch 1 — Setup record core** (`MB_XPCMSUBS.A`) | — | — |
| 1 | `MVTOSU` — `MB_XPCMSUBS.A:35–135` | Setup (write: compress VRAM → record) | done — nibble/packing only, no value transform: `SLOSPLT`/`SHISPLT` ← splits verbatim; `SATKREL` = attack hi / release lo nibble (4-bit each); `STOUPRS` = touch hi / pressure lo; `SNSSRTG` = shift sign bit 7 \| retrigger nibble \| shift option field bits 4–6 (VRAM keeps option doubled); `SNSAGAS` = gliss flag bit 7 \| play-order bits 4–6 (3-bit) \| shift *magnitude* bits 0–3 (`ABS` of signed `ARSHIFT`); `SREGLCM`/`SATEMPO` as §2.1–§2.2; `SDURVEL` = velocity source bits 5–7 \| note duration bits 0–4; `SSHFLMT` verbatim |
| 2 | `MVFRSU` + `LDSETU1–7` — `MB_XPCMSUBS.A:136–289` | Setup (read: expand record → VRAM, retransmit) | done — exact inverse of row 1 (splits verbatim; nibbles unpacked to `ATTWRK`/`RELWRK`/`TCHWRK`/`PRSWRK` via `MVTOWRK`, a plain store, `MB_TOUCHC.A:28`; shift reassembled as two's complement from magnitude + sign bit; region bit 2 sets arp on/off — runtime, not encoding). No transform beyond row 1's packing |
| — | **Batch 2 — Instrument record core** (`MB_XPCMSUBS.A`) | — | — |
| 3 | `MVTOAI` — `MB_XPCMSUBS.A:291–458` | Instrument (read: record → active control block) | done — `IMCHAN`: ch byte = channel−1 (bits 0–3, 0-origin) \| mono count−1 (bits 4–7); `IPROG` verbatim (wire −1 at send, `XMITAI`); `ITRANSP` verbatim signed (VRAM adds +21 key bias — runtime); `IVELWMD` = vel option bits 4–6 \| right wheel mode bits 2–3 \| left wheel mode bits 0–1; bit-7s of `IFXDVEL`–`ISLDRB` → runtime flag byte (poly-press / mode-enable / mono-poly / omni / 3 region bits); velocity map rebuilt from `ILPVOFV`/`ILPVONV` bit 7s (MSB/LSB) → `AVMAP` = map×2; pressure map likewise from right pedal bit 7s; all other values copied with bit 7 stripped |
| 4 | `MVFRAI` — `MB_XPCMSUBS.A:459–628` | Instrument (write: active control block → record) | done — exact inverse of row 3, plus zero-fills the record first (undefined bits = 0); pedal ON/OFF value bytes keep bit 7 for the map MSB/LSB (values are 7-bit), button OFF bytes keep bit 7 for mode; continuous/button destinations OR'd with their flag bits (as §2.3). No value transforms beyond rows 1–4's packing |
| — | **Batch 3 — Setup panel layer** (`MB_LDSTSUBS.A`) | — | — |
| 5 | `SVALCAT` + `SVLV00–26` / `SVALVAL` — `MB_LDSTSUBS.A:668–805` | Setup (validate, panel units) | done — category table (`MB_LDSTSUBS.A:674`) and all 13 validators read; display-unit ranges confirmed for every existing setup param: splits 21–108 (±21 test + mutual-overlap check `SVLV00/02`); sliders 0–10; region 0–7; latch src 1–4 (zero fails); latch mode 0–4; play order / velocity source 0–7 (shared cat 12); gliss 0/1; shift ±12 two's complement; tempo raw byte (accepts 0–13, 20–255 — consistent with §2.1); duration 0–19; **shift limit 1–88 in firmware vs doc "0–88" (discrepancy, §2.4.7)**; option 1–7 |
| 6 | `SVLG00–24` / `SVALGET` — `MB_LDSTSUBS.A:807–895` | Setup (read, panel units) | done — the only non-identity getters: splits `AD #21` (±21), latch src `INC A` (+1, §2.2.2), gliss bit-7→bit-0 double roll, option `LSR; INC` (÷2+1, §2.2.4); every other setup getter returns the working value as-is (sliders, region, latch mode, play order, velocity source — `ARNTVEL` is the 3-bit field, shift two's complement as-is, tempo/duration/limit raw bytes) |
| 7 | `SVLS00–24` / `SVALSTO` — `MB_LDSTSUBS.A:897–975` | Setup (write, panel units) | done — exact inverses of row 6 (`SB #21`, `DEC A`, bit-0→bit-7, `DEC; ASL`); region store also rebuilds the runtime region mask (`ARPPGT1,X → ARRNMS`), tempo/duration stores trigger `UPDATPO` work-value recompute when the arp is on — both runtime, not encoding. No transform beyond rows 5–6 |
| — | **Batch 4 — Instrument panel layer** (`MB_LDSTSUBS.A`) | — | — |
| 8 | `VALCAT` + `VALV00–26` / `VALVAL` — `MB_LDSTSUBS.A:30–225` | Instrument (validate, panel units) | todo |
| 9 | `VALG00–26` / `VALGET` — `MB_LDSTSUBS.A:227–435` | Instrument (read, panel units) | todo |
| 10 | `VALS00–26` / `VALSTO` — `MB_LDSTSUBS.A:441–660` | Instrument (write, panel units) | todo |
| — | **Batch 5 — Addressing and master** | — | — |
| 11 | `SETIADR`/`SETLADR` (+`INSCLSS`) — `MB_MISCSUBS.A:110–165` | Instrument + list (index → address, A-bank re-map) | todo |
| 12 | `CALCSUA` — `MB_MISCSUBS.A:413–430` | Setup (index → address) | todo |
| 13 | `MASTRS` save + `MSTRVAL` — `MB_EDIT.A:1528–1680` | Master (write + validate) | todo |
| — | **Batch 6 — Edit-flow record I/O** (`MB_EDIT.A`) | — | — |
| 14 | `INEOSV0–3` instrument save — `MB_EDIT.A:368–412` | Instrument (write, 32-byte copy of INSTR0) | todo |
| 15 | `SUEOAD`/`SUEODL*` setup item add/delete — `MB_EDIT.A:530–720` | Setup item refs (write, direct byte edit) | todo |
| 16 | `MLEDIT`/`MLEEDT*` + `VALLVAL` list edit/save — `MB_EDIT.A:1013–1290` | List (read into MLIST0, write back, direct) | todo |
| — | **Batch 7 — Bulk and restore** | — | — |
| 17 | `MIDUMP` — `MB_IOSUBS.A:94–155` | Whole region (read, SysEx out) | todo |
| 18 | `MILOAD` (+`MLOAD3`) — `MB_IOSUBS.A:156–246` | Whole region (write, SysEx in; v3.x raw) | todo |
| 19 | `RESTOR`/`RESTOR1–C` factory restore — `MB_DIAGS.A:1060–1185` | All records (write, ROM copy) | todo |
| — | **Batch 8 — Remaining stores** | — | — |
| 20 | `AIMSAV*` immediate-access save — `MB_IMMEDACC.A:305–420` | Setup (via MVTOSU) + list (note-list capture) | todo |
| 21 | `ARCAPTR` arp note-list capture — `MB_ARPPEG.A:1678–~1740` | List (write, note-list variant §1.5) | todo |
| 22 | `CASSDMP`/`CASSRES*` cassette — `MB_CASSETTE.A:60–417` | Whole region (legacy cassette; app out of scope) | todo |

#### 2.4.2 Setup — split points P1/P2 (`SLOSPLT`/`SHISPLT`, setup +8/+9)

The record stores the split points as *scan-sequence key numbers* (0-origin from
the lowest key); the panel shows MIDI note numbers. The ±21 conversion lives in the
panel layer only — `MVTOSU`/`MVFRSU` copy splits verbatim between record and VRAM.

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | `SLOSPLT` (setup +8), `SHISPLT` (+9) — full byte each | `src` | `MB_STORAGE.A:492-493`; §1.5 |
| Stored range | 0–87 (= panel 21–108, MIDI note numbers C3…G8); stored = **panel − 21** | `src`+`doc` | `SVLS00` (`SB #21`); `SVALCAT` "(21-108 …)"; doc §4.1 P1/P2 "21–108" |
| Panel↔stored | panel = stored + 21 (`SVLG00`); stored = panel − 21 (`SVLS00`) — the only non-identity setup transform besides latch src / gliss flag / option | `src`+`doc` | `MB_LDSTSUBS.A:826-831`, `916-921`; doc §4.1 |
| Validation | 0–87 in key units after the −21; plus mutual overlap check: P1 must be ≤ current right split, P2 ≥ left split (overlap returns `56 err`) | `src`+`doc` | `SVLV00/02` (`MB_LDSTSUBS.A:722-743`); doc §4.1 P2 "must be ≥ P1, else 56 err" |
| Factory cross-check | FASETUP Setup 1 splits $1B/$3F = key numbers 27/63 → panel 48 (C3) / 84 (C6), the documented defaults | `src`+`doc` | `MB_SETUPS.A:42`; doc §4.1 defaults 48/84 |

Conversion both ways is a constant offset of 21 (the scan-sequence key number of
middle C, `60 − 39`): `panel = stored + 21`, `stored = panel − 21`.

| Panel (MIDI note) | Stored (dec) | Stored (hex) | Segment / note |
| --- | --- | --- | --- |
| 21 (lowest key) | 0 | $00 | min: stored = panel − 21 |
| 48 (C3 — factory default) | 27 | $1B | interior: stored = panel − 21 |
| 108 (highest key) | 87 | $57 | max: stored = panel − 21 |

#### 2.4.3 Setup — slider settings P10–P14 (`SATKREL`, `STOUPRS`, retrigger nibble)

All five performance-slider settings are **raw 0–10** in every representation
(panel, VRAM working value, record nibble). The only difference is *packing*:
`SATKREL` = attack hi / release lo nibble, `STOUPRS` = touch hi / pressure lo
nibble, retrigger = low nibble of `SNSSRTG`.

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | P10/P11 `SATKREL` +10 (bits 4–7 / 0–3); P12/P13 `STOUPRS` +11; P14 = `SNSSRTG` bits 0–3 | `src` | `MB_STORAGE.A:494-496`; §1.5 |
| Stored range | 4-bit fields, values 0–10 — **raw, panel = stored** (a nibble can hold 0–15; the validator caps at 10) | `src`+`doc` | `SVLV04` (`CMP #11`); doc §4.1 P10–P14 "0, or 1–10" |
| Panel↔stored | identity in all three layers: `SVLG04`/`SVLS04` read/write the working value as-is; `MVTOSU`/`MVFRSU` pack/unpack the nibble with no scaling (`MVTOWRK` is a plain store) | `src`+`doc` | `MB_LDSTSUBS.A:831`, `921`; `MB_TOUCHC.A:28`; §2.4 rows 1–2 |
| Panel semantics | 0 = follow the physical slider position; 1 (fully down) – 10 (fully up) = fixed setting, slider input ignored | `src`+`doc` | doc §4.1 P10 "Meaning" column |
| Factory cross-check | FASETUP Setup 1 `SATKREL` = $00, `STOUPRS` = $00 → all 0 (factory default) | `src`+`doc` | `MB_SETUPS.A:42`; doc §4.1 defaults 0 |

Conversion both ways is the identity: `panel = field; field = panel` (0–10 in a 4-bit nibble).

| Panel | Stored nibble (dec) | Segment / note |
| --- | --- | --- |
| 0 (follow slider — factory default) | 0 | min: raw |
| 5 (mid-travel fixed setting) | 5 | interior: raw |
| 10 (fully up — editor maximum) | 10 | max: raw; nibble could hold 11–15 in a corrupted dump, but no editor path can write them |

#### 2.4.4 Setup — play order + glissando P23/P24 (`SNSAGAS` bits 0–6 / bit 7)

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | P23 play order = `SNSAGAS` bits 4–6; P24 gliss flag = `SNSAGAS` bit 7 (VRAM: `ARSEQNC` bits 0–2, `ARGLISS` bit-7 flag byte) | `src` | `MB_STORAGE.A:498`; §1.5 |
| P23 stored range | 3-bit field, values 0–7 — **raw, panel = stored** (as-is in all three layers) | `src`+`doc` | `SVLG12`/`SVLS12`; `SVLV12` (`CMP #8`); doc §4.1 P23 "0–7" |
| P23 panel semantics | 0 as played; 1/5 up-down; 2/6 up then down… (doc P23 table); odd = no end-note repeats, even = repeats | `src`+`doc` | doc §4.1 P23 table |
| P24 stored form | 0/1 **as a bit flag**: VRAM keeps it in bit 7 (`ARGLISS`), record bit 7 of `SNSAGAS`; the editor rolls bit 0 ⇄ bit 7 | `src`+`doc` | `SVLS14` (`LSR A; ROR A`); `SVLG14` (two rolls + mask) |
| P24 validation | 0/1 in display units (fail above 1) | `src`+`doc` | `SVLV14`; doc §4.1 P24 "0–1" |
| Factory cross-check | FASETUP Setup 1 `SNSAGAS` = $0C → play order 0, gliss off (documented defaults) | `src`+`doc` | `MB_SETUPS.A:42`; doc §4.1 defaults 0/0 |

P23 conversion is the identity: `panel = field; field = panel` (0–7 in a 3-bit
field). P24 conversion is a bit-position move only: `panel = flag; field =
panel` (0/1 in a 1-bit field).

| Panel | Field (dec) | Segment / note |
| --- | --- | --- |
| P23 = 0 (as played — factory default) | 0 | min: raw |
| P23 = 4 (up-down, end notes repeated) | 4 | interior: raw |
| P23 = 7 (random C); P24 = 0 / 1 | 7; gliss flag 0 / $80 in `SNSAGAS` bit 7 | max: raw; flag row shows record byte form |

#### 2.4.5 Setup — note shift P25 (`SNSSRTG` bit 7 sign + `SNSAGAS` bits 0–3 magnitude)

P25 is a **signed** value stored *split across two record bytes*: the sign in
`SNSSRTG` bit 7, the magnitude (0–12) in `SNSAGAS` bits 0–3. The VRAM working
value `ARSHIFT` is the ordinary two's-complement byte (−12…+12), so panel = stored
value exactly; the split is a packing detail of the record.

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | sign = `SNSSRTG` bit 7; magnitude = `SNSAGAS` bits 0–3 (4-bit field, holds 0–15) | `src` | `MB_STORAGE.A:496-498`; §1.5 |
| Stored range | signed −12…+12 — **raw two's complement, panel = stored** (no offset); negatives are entered in complement form | `src`+`doc` | `SVLG16`/`SVLS16` as-is; doc §4.1 P25 "−12…+12, negatives via complement entry" |
| Panel↔stored | `panel = ARSHIFT` (two's complement); record: sign bit from bit 7, magnitude `ABS(ARSHIFT)` (`MVTOSU`), rebuilt on read (`MVFRSU`) | `src`+`doc` | `MB_LDSTSUBS.A:862`, `955-957`; rows 1–2 |
| Validation | accept if 0…+12 or −1…−12 (two's-complement compares) | `src`+`doc` | `SVLV16` (`CMP #13` / `CMP #-12`) |
| Factory cross-check | FASETUP Setup 1: sign bit clear, magnitude $0C → +12 (doc notes factory Setup 1 uses +12; default is 0) | `src`+`doc` | `MB_SETUPS.A:42`; doc §4.1 P25 |

Conversion both ways is the identity on the signed value: `panel = stored` (two's
complement byte; max magnitude 12 fits the 4-bit field with room to spare).

| Panel | Sign bit (SNSSRTG b7) | Magnitude (SNSAGAS nibble) | Segment / note |
| --- | --- | --- | --- |
| −12 (min) | 1 | 12 ($0C) | min: raw two's complement |
| 0 (default) | 0 | 0 ($00) | interior: raw two's complement |
| +12 (max; factory Setup 1) | 0 | 12 ($0C) | max: raw two's complement |

#### 2.4.6 Setup — note duration + velocity source P27/P28 (`SDURVEL`)

Both arp note fields share one record byte: `SDURVEL` bits 0–4 = duration,
bits 5–7 = velocity source. Both are **raw** in every layer.

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | P27 duration = `SDURVEL` bits 0–4 (5-bit, holds 0–31); P28 velocity source = bits 5–7 (3-bit, holds 0–7) | `src` | `MB_STORAGE.A:503`; §1.5 |
| P27 stored range | 0–19 — **raw, panel = stored** (validator caps the 5-bit field at 19) | `src`+`doc` | `SVLG20`/`SVLS20`; `SVLV20` (`CMP #20`); doc §4.1 P27 "0, 1–9, 10–19" |
| P28 stored range | 0–7 — **raw, panel = stored** (`ARNTVEL` is the 3-bit field itself) | `src`+`doc` | `SVLG12`/`SVLS12`; `SVLV12` (`CMP #8`); doc §4.1 P28 "0–7" |
| Factory cross-check | FASETUP Setup 1 `SDURVEL` = $27 → duration 7 (1 beat), velocity source 1 (as played when latched) — documented defaults | `src`+`doc` | `MB_SETUPS.A:46`; doc §4.1 defaults 7/1 |

Conversion both ways is the identity for both fields (byte = velocity source << 5 \|
duration).

| Panel | Stored field (dec) | `SDURVEL` byte (hex) | Segment / note |
| --- | --- | --- | --- |
| P27 = 0 (mono pressure) / P28 = 0 (fixed from instrument P47) | 0 / 0 | $00 | min: raw |
| P27 = 7 (1 beat) / P28 = 1 (as played when latched — factory default) | 7 / 1 | $27 | interior: raw; matches factory byte exactly |
| P27 = 19 (2 s) / P28 = 7 (control pedal 2 — editor max) | 19 / 7 | $F3 | max: raw; editor maxima |

#### 2.4.7 Setup — shift limit P29 (`SSHFLMT`, setup +17)

| Fact | Value | Tag | Firmware ref / doc ref |
| --- | --- | --- | --- |
| Field location | `SSHFLMT` bits 0–6 (full byte; bit 7 unused) | `src` | `MB_STORAGE.A:504`; §1.5 |
| Stored range | **firmware validator accepts 1–88** (`BEQ fail` on zero, `CMP #89`) — raw byte | `src` | `SVLV22`, `MB_LDSTSUBS.A:786-790` |
| Discrepancy | doc §4.1 P29 says "0–88" but the firmware rejects 0 — the documented lower bound is unreachable from any editor path; correct doc to **1–88** | `src` over `doc` | `SVLV22`; doc §4.1 P29 (to be corrected) |
| Panel↔stored | identity in all three layers: `SVLG22`/`SVLS22` as-is; record byte verbatim | `src`+`doc` | `MB_LDSTSUBS.A:874`, `969-975` |
| Factory cross-check | FASETUP Setup 1 `SSHFLMT` = $0C → 12 (documented default) | `src`+`doc` | `MB_SETUPS.A:42`; doc §4.1 default 12 |

Conversion both ways is the identity: `panel = stored; stored = panel` (1–88 in a 7-bit field).

| Panel | Stored (dec) | Segment / note |
| --- | --- | --- |
| 1 (firmware minimum; doc's "0" is rejected by the editor) | 1 | min: raw |
| 12 (factory default) | 12 | interior: raw |
| 88 (editor maximum) | 88 | max: raw |
