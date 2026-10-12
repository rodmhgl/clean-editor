# Spec: Clean MIDI Editor

**Status:** Draft v1 (domain model settled, see CONTEXT.md and docs/adr/) · **Author:** Rod Stewart · **Date:** 2026-10-11
**Audience:** Claude Code (implementation agent)

---

## 0. Read this first

- **Goal:** A free, MIT-licensed editor/controller for the **Clean** stereo dynamics pedal. It covers the same parity feature set as the Lost+Found editor (§1).
- **Starting point:** This is a fork of the Lost+Found editor (`rodmhgl/lost-found-editor`, commit `2b04e2d`), not a shared core (ADR 0001). Generic parts stay as they are. Pedal knowledge is replaced. Sections marked **Δ L+F** describe what changes from the Lost+Found spec. Anything this spec doesn't mention behaves as Lost+Found does.
- **Vocabulary:** Use the terms in `CONTEXT.md` exactly (Preset, Slot, Working State, Slot Map, Sync Status, Bypass, Swell, Hidden Options, …). Clean has no Channels, Modes, Variants or Effects. Remove those terms from the code, the UI and the help.
- **Communication is one-way.** The pedal only *receives* MIDI, through a ¼" TRS MIDI jack (usually via a MIDIBox). The editor keeps its own belief about the pedal's state and shows how far it trusts that belief (Sync Status, §5.2).
- **Raw controls model:** As in Lost+Found's ADR 0001, state stores the raw values the editor sends. Clean derives nothing from them except help text.
- **Unverified facts** are tracked in `docs/hardware-checks.md`. All of them must be resolved on a real pedal before M4.
- **Branding:** Don't use Chase Bliss names, logos, artwork or pedal graphics in the UI. Refer to "Clean" only descriptively. Draw all UI from scratch. Don't commit the manuals (they are git-ignored).
- **MIDI source of truth:** §4 is transcribed from the official Clean MIDI manual. Every CC number, value mapping and default lives in one data file, `src/midi/map.ts`.

---

## 1. Parity scope

| Feature | v1 |
| --- | --- |
| Control all pedal parameters remotely | ✅ |
| Access Hidden Options without dips/menus | ✅ |
| Save/recall Presets to disk | ✅ (Library, §5.6) |
| Save/recall to the pedal's memory | ✅ (Slots, §5.7) |
| Every parameter automatable | ✅ via Pass-through (§5.8) |
| Settings retained between sessions | ✅ |
| Resizable UI, installable PWA | ✅ |
| Onboard help for every parameter | ✅ |
| Undo/redo, Slot Map, Virtual Pedal, Sync Status | ✅ |

**Δ L+F, removed:**
- Knob labels that follow the active Effect
- the Effect browser
- tap tempo and subdivisions
- MIDI clock
- Random triggers
- Dry Kill
- the Routing diagram

**Δ L+F, changed:** Factory Reset (CC 56) only puts the Live Hidden Options back to their defaults. Saved Slots are untouched, so the Slot Map stays (§5.2, §5.5).

---

## 2. Platform & tech stack

Unchanged from Lost+Found: browser only (Chrome/Edge, Web MIDI), TypeScript + React + Vite, Zustand, PWA via `vite-plugin-pwa`, Library on the File System Access API with an IndexedDB fallback, Vitest + Playwright, and CI on ubicloud runners that deploys to GitHub Pages.

**Δ L+F, renames:**

| Item | Value |
| --- | --- |
| Package | `clean-editor` |
| Repo | `rodmhgl/clean-editor` |
| Pages URL | `rodmhgl.github.io/clean-editor` |
| PWA name / short name | "Clean Editor" / "Clean" |
| IndexedDB names | `clean-library`, `clean-session` |
| Layout persist key | `clean-layout` |

Also update the Playwright `PAGES_URL`, the index.html title and the affiliation notice.

**Δ L+F, visual identity:** the same design tokens and fonts (Archivo, IBM Plex Mono, paper/ink palette) with a **different accent colour**, so the two installed PWAs can't be confused.

---

## 3. Pedal model (domain knowledge)

### 3.1 Architecture

Clean is a single, true-stereo analog compressor with one set of controls.

Signal path: pre-emphasis → compressor → dynamic EQ → mixer (Wet and Dry levels) → limiter → de-emphasis. The limiter comes last and affects both wet and dry. Each side has two compression stages in series:
- a shape-shifting compressor, set by DYNAMICS
- an automatic hard limiter that follows it

An envelope follower drives the compressor. It follows either the input or the 1/8" sidechain input. MISO splits a mono input to stereo.

### 3.2 Knobs

- **Dynamics:** the amount of compression. Its sweep runs from compression (feedback, up to about 10:1) to hard limiting at noon, with feedforward limiting blending in past noon, and then to tube-like **sag** at the top.
- **Sensitivity:** the threshold, i.e. what counts as "too loud". Higher is more sensitive. On the pedal it becomes Ramp Speed while ramping is engaged, but MIDI has a separate Ramp Speed control (§3.6). In Dusty mode it sets the limiter's distortion threshold.
- **Wet / Dry:** the levels of the processed and unprocessed signals. Both can boost.
- **Attack:** 0.5 ms to 300 ms. It also sets the speed of the Shifty and Modulated EQ modes and of Motion.
- **EQ:** a one-knob two-way EQ. Counter-clockwise removes highs, clockwise removes lows, and noon is flat (no effect) in every mode.

### 3.3 Toggles (3-position)

| Toggle | Left (pos 1) | Middle (pos 2) | Right (pos 3) |
| --- | --- | --- | --- |
| Release | Fast (50 ms) | User (User Release, default 650 ms) | Slow (1.5 s) |
| Mode (EQ mode) | Shifty: moves toward full frequency when you play | Manual: fixed | Modulated: modulates when you play |
| Physics | Wobbly | Off (stable) | Twitchy |

### 3.4 Footswitches

- **Bypass** (right): taps engage/bypass the pedal. Holding it on the pedal = **Dynamics Max** (maxes out sag).
- **AUX** (left): engages **Swell**, which is green on the left LED. It's momentary unless the Latch dip is on. With the Swell Aux dip off it's a **Dynamic** swell (swells in above the Sensitivity threshold and out below it). With Swell Aux on it's a **Manual** swell: holding mutes, releasing swells in, and a tap triggers one swell.
- Both footswitch states (Bypass, Swell) are stored in a Preset. Recalling a Slot restores both. PC 0 (Live) restores the last Live footswitch states. Dynamics Max is a Performance Control.

### 3.5 Hidden Options

On the pedal, these are reached by holding both footswitches. Each one lives under a host control:

| Hidden Option | Host control | Range / values |
| --- | --- | --- |
| Gate Release | Dynamics | faster → slower |
| Gate Threshold | Sensitivity | lower → higher (gate only active with the Noise Gate dip) |
| Swell In | Wet | 100 ms → 4 s |
| User Release | Attack | 50 ms → 1.5 s (default 650 ms, noon) |
| Envelope Balance | EQ | less → more low-cut on the control signal (not audible as filtering) |
| Swell Out | Dry | 100 ms → 4 s |
| Envelope Type | Release toggle | Analog · Combo (Analog attack, Adaptive release) · Adaptive |
| Shifty Response | none: MIDI only | ASR · Envelope. Only affects the Shifty EQ mode |
| Spread Routing | Physics toggle | EQ · Both · Volume (compressor and swell) |

All Hidden Options are saved with a Slot and stored per Preset. The pedal's own Hidden Options reset (flipping the preset toggle) is not exposed.

### 3.6 Dip switches, ramping and expression

- **Left bank (ramp / expression targets):** Dynamics, Attack, EQ, Dry, Wet, then Bounce, Sweep (B/T), Polarity (F/R). Ramping is engaged as soon as any target dip is on. Bounce gives continuous motion. Without Bounce, the ramp runs once when the pedal is engaged.
- **Right bank (Customize):** Miso, Spread, Latch, Sidechain, Noise Gate, Motion, Swell Aux, Dusty.
- **Motion:** modulates the amount of compression while you play. Dynamics sets the depth and Attack sets the rate.
- **Dusty:** turns the limiter into a crumbly overdrive, with Sensitivity as a loose amount control.
- **Spread:** stereo motion for the EQ, compressor and swells, and independent L/R dynamics. Spread Routing chooses which parts get the motion.
- **Expression / CV:** moves whichever knobs have their target dips on, or Sensitivity if no target dip is on.
- All dip states are stored in a Preset.

### 3.7 Preset toggle and Slots

The toggle reads "left / Live / right": **Slot 2 = toggle left**, **Slot 1 = toggle right**. There is no Bank dip, so there are only two Toggle Slots. The UI says "Slot 1 · Toggle Right" and "Slot 2 · Toggle Left".

---

## 4. MIDI implementation (official)

Input only, over ¼" TRS. Default MIDI channel **2** (1–16, set in Global Settings). Knob and Hidden Option values are 0–127.

- For on/off params the pedal reads **0 = off, ≥1 = on**, and the editor sends **0 / 127**.
- For 3-position toggles the pedal reads **0 or 1 → pos 1, 2 → pos 2, ≥3 → pos 3**, and the editor sends **1 / 2 / 3**.

`ParamDef` is unchanged from Lost+Found. **Δ L+F:** the `group` union becomes `'knob' | 'toggle' | 'hidden' | 'dipLeft' | 'dipRight' | 'footswitch' | 'performance'`.

### 4.1 Knobs

| Param | CC | Default (New) |
| --- | --- | --- |
| Dynamics | 14 | 39 |
| Sensitivity | 15 | 77 |
| Wet | 16 | 77 |
| Attack | 17 | 39 |
| EQ | 18 | 64 (noon detent) |
| Dry | 19 | 77 |

The defaults are the manual's "safe space" setting, read by eye.

### 4.2 Toggles

| Param | CC | Pos 1 | Pos 2 | Pos 3 | Default |
| --- | --- | --- | --- | --- | --- |
| Release | 21 | Fast | User | Slow | 2 |
| Mode | 22 | Shifty | Manual | Modulated | 2 |
| Physics | 23 | Wobbly | Off | Twitchy | 2 |

### 4.3 Hidden Options

| Param | CC | Value | Default |
| --- | --- | --- | --- |
| Ramp Speed | 20 | 0–127 | 64 |
| Gate Release | 24 | 0–127 | 64 |
| Gate Threshold | 25 | 0–127 | 26 |
| Swell In | 26 | 0–127 | 64 |
| User Release | 27 | 0–127 | 64 |
| Envelope Balance | 28 | 0–127 | 0 |
| Swell Out | 29 | 0–127 | 64 |
| Envelope Type | 31 | toggle: Analog / Combo / Adaptive | 1 |
| Shifty Response | 32 | enum: ASR = 0, Envelope = 3 | 3 |
| Spread Routing | 33 | toggle: EQ / Both / Volume | 2 |

The MIDI manual calls these Noise Gate Release, Noise Gate Sens, Balance Filter and Envelope Mode (Hybrid = Combo). Use the CONTEXT.md names. Ramp Speed is grouped with the Hidden Options, as it is in Lost+Found. The defaults come from MIDI dumps of the pedal; Ramp Speed's 64 is assumed, as the factory Slots don't set it. Shifty Response value 2 appears unused, so the pedal's ≥1 = Envelope reading is kept.

### 4.4 Footswitches

| Function | CC | Value | Scope |
| --- | --- | --- | --- |
| Bypass | 102 | 0 bypassed / ≥1 engaged | preset (default engaged) |
| Swell | 103 | 0 off / ≥1 on | preset (default off) |
| Alt Menu (= holding both switches) | 104 | 0 exit / ≥1 enter | never sent by the editor. Raw MIDI panel only |
| Swell (alternate) | 105 | 0 off / ≥1 on | AUX hold (CC 103 is AUX press). Decoded in Pass-through. Never sent |
| Dynamics Max (= holding right switch) | 106 | 0 off / ≥1 on | performance |

### 4.5 Dip switches (0 off / ≥1 on)

CC numbers run left→right looking down at the pedal.

| Left bank | CC | | Right bank | CC |
| --- | --- | --- | --- | --- |
| Dynamics | 61 | | Miso | 71 |
| Attack | 62 | | Spread | 72 |
| EQ | 63 | | Latch | 73 |
| Dry | 64 | | Sidechain | 74 |
| Wet | 65 | | Noise Gate | 75 |
| Bounce | 66 | | Motion | 76 |
| Sweep (0 = B, ≥1 = T) | 67 | | Swell Aux | 77 |
| Polarity (0 = F, ≥1 = R) | 68 | | Dusty | 78 |

### 4.6 Other

| Function | CC | Value | Scope |
| --- | --- | --- | --- |
| Ramping on/off | 52 | 0 off / ≥1 on (UI "Ramping": ON sends 127) | performance |
| Factory Reset | 56 | any (editor sends 127) | resets the Live Hidden Options (not Ramp Speed); Slots untouched |
| Expression (EOM) | 100 | 0–127 | performance |
| Save to Slot | 111 | value = Slot # (1–122) | — |

Lost+Found measured CC 52's polarity on hardware as inverted (0 = ramping on). On Clean it is as the manual says: 0 = off, ≥1 = on.

### 4.7 Program Change & Slots

- **122 Slots.** Slots 1–2 are the Toggle Slots and ship with factory presets (contents in docs/hardware-checks.md #7).
- **Recall:** PC n. An empty Slot recalls nothing. **PC 0** = Live.
- **Save:** CC 111 = n. The editor sends Send All first, then CC 111, which saves without the Alt Menu or held footswitches. The manual's other save path (PC while holding both footswitches) isn't usable from the editor.
- **Set pedal MIDI channel:** power up holding both footswitches. The pedal adopts the MIDI channel of the first PC or CC it receives. The wizard is the same as Lost+Found's: it sends PC 0 on the chosen MIDI channel.
- No SysEx, dump, clock or MIDI out/thru.

---

## 5. Features (v1)

Only the differences from Lost+Found §5 are listed here. Everything else carries over.

### 5.1 Device connection

- **Send All order:** dips → toggles → Hidden Options → knobs → footswitches (Bypass, Swell). Performance Controls are never sent by Send All.
- **Test button:** toggles Bypass off and on so the user can watch the LED.

### 5.2 Sync Status

| Status | Entered when |
| --- | --- |
| **In Sync** | After Send All, or after recalling a Slot the Slot Map has an entry for |
| **Possibly Stale** | On launch or reconnect, after going Live (PC 0, including the MIDI channel wizard), after a Factory Reset, and while a recalled Preset or New is being sent |
| **Unknown** | After recalling a Slot with no Slot Map entry, including the factory Slots 1 and 2 until the editor stores to them |

**Δ L+F:** there are no Random triggers and no "Mode: unknown" display. Factory Reset keeps the Slot Map, as it leaves Slots untouched. The factory Slots 1 and 2 stay Unknown: the user may have overwritten them.

### 5.3 Virtual Pedal

It decodes every message into a simulated state, shows the knobs, toggles, dips and both LED states, stores Slots and keeps the decoded log. Example log line: `CC 22 = 1 → Mode → Shifty`.

Clean-specific log notes:
- "Ramping engaged: SENSITIVITY knob now sets ramp speed" (any target dip on)
- "Dusty: limiter is now an overdrive"
- "Sidechain: following the external input"
- "Swell Aux: AUX now triggers manual swells"
- "Shifty Response has no effect outside the Shifty EQ mode"

Notes about unconfirmed behaviour carry "(unverified)" until their hardware check is resolved. No audio is modelled, and the factory Slots aren't simulated.

### 5.4 Main editor panel

The layout follows the pedal's geometry, not its graphics:

- **Knobs:** top row Dynamics · Sensitivity · Wet; middle row Attack · EQ · Dry. EQ is bipolar with a noon detent ("flat").
- **Toggles:** Release · Mode · Physics, each showing its position name.
- **Footswitches:** Swell (left) and Bypass (right) as stored toggles. Next to them, a **Dynamics Max** hold button: press sends 127, release / pointer cancel / blur sends 0, and shift-click latches it in the editor. It works the same whatever Latch is set to.
- **Preset toggle strip:** "Slot 2 · Toggle Left / Live / Slot 1 · Toggle Right".
- **Performance strip:** Expression slider (CC 100) and Ramping switch (CC 52).
- The Working State name with a modified marker.

### 5.5 Hidden Options and dips

- **Hidden Options panel:** the same 3×3 grid as the main panel, so each Hidden Option sits where its host control does. Ramp Speed sits beside the grid. Envelope Balance has no noon detent.
- **Help for Sensitivity and Ramp Speed** explains that the physical Sensitivity knob doubles as ramp speed while ramping.
- **Dip panel:** two banks of 8, grouped "Ramp / Expression targets" and "Customize".
- **Global Settings:** the MIDI channel, and a **Factory Reset…** button. It confirms first, then sends CC 56 and puts the Working State's Hidden Options back to their defaults (Ramp Speed stays). It clears the undo history and makes the Sync Status Possibly Stale, since the editor can't tell whether it changed a recalled Slot's sound. The Raw MIDI panel keeps its CC 56 guard.

### 5.6 Presets and Library

- **Preset contents:** every `scope: 'preset'` param, which is all knobs, toggles, Hidden Options (with Ramp Speed), dips, Bypass and Swell.
- **Library list:** name, notes and dates. There's no Effect summary or Effect filter. A short summary replaces it, built from the active Customize dips in bank order (e.g. "Spread · Swell Aux · Dusty"), and left out when none is on.
- **Files (ADR 0002):** `*.cleanpreset.json` with `format: "clean-preset"`, and `*.cleanbundle.json` with `format: "clean-bundle"`. `schemaVersion` starts at 1.
- **Factory Presets:** Factory Left and Factory Right (the pedal's factory Toggle Slots) are built in, from `src/presets/`. The Library always lists them under "Factory", even before a folder is chosen. They are read-only: Recall, Export and Duplicate (into the Library) only. Save on one asks for Save As. They aren't files in the Library or in its Bundle. An imported copy that matches is skipped; a changed one is added as a new Preset. Slots 1 and 2 stay Unknown until the editor stores to them, since the user may have overwritten them.
- **Wrong-pedal files:** a file with any other `format` is refused, never loaded best-effort. A `lost-found-*` format gets the message "This is a Lost+Found Preset, open it in the Lost+Found editor" (or "…Lost+Found Bundle…" for a Bundle).

### 5.7 Slots and Slot Map

There's a 122-Slot grid with Slot 1 labelled "Toggle Right" and Slot 2 "Toggle Left". Recall, store and the Slot Map work as in Lost+Found.

### 5.8 Pass-through

As in Lost+Found, but there's no clock to forward. CC 105 is decoded as described in §4.4.

### 5.9 Undo/redo

Unchanged from Lost+Found.

### 5.10 Help

- Every control has a hover card (name, CC #, value, meaning). `describeControl` gives context-aware meanings, for example:
  - EQ's direction and mode
  - Sensitivity noting that it's the Dusty amount, or that ramping has taken over the physical knob
  - Dynamics naming the zone it's in: compression below 64, limiting from 64, sag from 102 (heard clearly from about 105)
  - Attack noting that it is also the EQ/Motion speed
  - User Release saying it only matters with Release in the middle
- **Guides** (`src/help/*.md`):
  - "Getting connected", adapted from Lost+Found
  - "How the controls interact": Sensitivity sets what "too loud" means, Dynamics sets how hard to clamp, Wet makes up gain, and the Dynamics sweep runs compression → limiting → sag
- There's no Effect browser. All wording is original and names no manufacturer.

### 5.11 Persistence, settings and UI

Unchanged, except for the shortcuts:

| Key | Action |
| --- | --- |
| ⌘S | Save |
| ⌘Z / ⇧⌘Z | Undo / redo |
| B | Toggle Bypass |
| W | Toggle Swell |
| ⌘E | Send All |
| ⌘H | Hidden Options panel |
| ? | Help |

**Δ L+F:** no Space/Tap, no 1–6 toggle keys and no ⌘R Random.

---

## 6. Milestones

1. **M1, fork and map:**
   - Import the Lost+Found tree as one commit naming `2b04e2d`.
   - Replace `map.ts`, and strip derive/effects/tempo/random/Channels.
   - Get the Virtual Pedal and unit tests green.
   - Rename everything (§2).
2. **M2, panels:** main panel, Hidden Options grid, dips, performance strip, help content and guides.
3. **M3, Library, Slots, Sync:** file format (ADR 0002), refusing wrong-pedal files, Slot labels, Sync rules, Pass-through, and e2e specs re-targeted to Clean.
4. **M4, hardware:** resolve every item in `docs/hardware-checks.md` on a real pedal, then release.
