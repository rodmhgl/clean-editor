# Clean Editor

A free editor/controller for the Clean stereo dynamics pedal. The pedal only receives MIDI, so the editor holds its own belief about what the pedal is doing.

## Pedal structure

**MIDI channel**:
The MIDI channel (1–16) the pedal listens on; default 2.
_Avoid_: channel (unqualified)

**Hidden Options**:
Settings reached on the pedal by holding both footswitches, each living under a knob or toggle: Gate Release, Gate Threshold, Swell In, Swell Out, User Release, Envelope Balance, Envelope Type, Spread Routing, Shifty Response.
_Avoid_: Alt menu (that is only the MIDI command to enter the state)

**Gate Threshold**:
The Hidden Option setting the level below which the Noise Gate mutes the input.
_Avoid_: Noise Gate Sens

**Gate Release**:
The Hidden Option setting how quickly the Noise Gate re-engages.
_Avoid_: Noise Gate Release

**Envelope Balance**:
The Hidden Option that filters lows out of the signal controlling the compressor (both the internal envelope and the sidechain); it is not heard as filtering.
_Avoid_: Balance Filter

**Envelope Type**:
The Hidden Option choosing the envelope follower: Analog, Combo (Analog attack with Adaptive release) or Adaptive.
_Avoid_: Envelope Mode; Hybrid (the MIDI manual's name for Combo)

**Shifty Response**:
The Hidden Option choosing how the Shifty EQ mode moves: ASR or Envelope. Affects only the Shifty EQ mode.
_Avoid_: Shifty Mode (Mode is the EQ toggle)

**Bypass**:
Whether the pedal's effect is engaged, set by the right footswitch. Stored in a Preset.
_Avoid_: On/off (ambiguous with Swell)

**Swell**:
Whether the swell effect is engaged, set by the AUX (left) footswitch. Stored in a Preset. Dynamic or Manual depending on the Swell Aux dip.
_Avoid_: AUX (that is the footswitch, not the state)

**AUX hold**:
Holding the AUX footswitch, which the pedal likely receives as CC 105 (hardware check #4). Momentary and stored nowhere: the editor names it in Pass-through but never sends it, and it leaves Swell as it was.

**Ramp Speed**:
The speed of ramping or bouncing. On the pedal the SENSITIVITY knob takes this role while ramping is engaged; over MIDI it is its own control.

## Presets and pedal memory

**Preset**:
A named snapshot of pedal state kept in the editor's library: all knobs, toggles, dip switches, Hidden Options and both footswitch states (Bypass and Swell). Keeps its identity when renamed; Duplicate and Save As create a new Preset.
_Avoid_: Patch, program; never use for a pedal memory location

**Library**:
The user's collection of Presets, stored as Preset files in a folder the user chooses, or in the browser's storage.

**Factory Preset**:
One of the two Presets built into the editor: Factory Left and Factory Right, the presets the pedal ships with in Slots 2 and 1. Listed in every Library, read-only: they can be recalled, stored, exported and duplicated, but not saved over, renamed or deleted. Recalling Slot 1 or 2 doesn't assume they still hold them.

**Bundle**:
A single file carrying full copies of several Presets, for sharing or backup. Holds no Slot numbers.
_Avoid_: Bank, set list

**Slot**:
One of the pedal's 122 numbered memory locations.
_Avoid_: Preset (for pedal memory)

**Toggle Slots**:
The Slots reachable from the pedal's physical preset toggle: Slot 1 = toggle right, Slot 2 = toggle left.

**Live**:
The pedal following its physical knobs rather than a stored Slot.

**Working State**:
The single pedal state the editor is currently editing and sending; may be modified relative to the Preset it was recalled from.
_Avoid_: Current preset, patch

**Editor State**:
Everything the editor believes about and controls on the pedal: the Working State, Performance Controls, Global Settings, Sync Status and Slot Map (plus the undo history of Working State edits).
_Avoid_: App state, store

**Slot Map**:
The editor's belief about what each Slot contains: a snapshot of the stored state plus a link to its source Preset. Never confirmed by the pedal.

**Global Settings**:
Pedal settings that are not part of a Preset: only the MIDI channel.

**Settings**:
The editor's own preferences. Never sent to the pedal; kept between sessions.
_Avoid_: Preferences, options; don't confuse with **Global Settings**, which the pedal holds

**Performance Controls**:
Momentary actions never stored in a Preset: Dynamics Max, Ramping on/off and Expression.

**Dynamics Max**:
The Performance Control that maxes out the sag effect, as holding the Bypass footswitch does on the pedal.

## Sync

**Sync Status**:
How far the editor trusts that its state matches the pedal: In Sync, Possibly Stale or Unknown.

**Pass-through**:
Forwarding MIDI received from another source (e.g. a DAW) to the pedal while updating the editor's state.

**Send All**:
Transmitting the editor's full state to the pedal, making Sync Status In Sync.

**Virtual Pedal**:
A simulated pedal inside the editor that decodes sent MIDI into pedal state, used in place of real hardware.
_Avoid_: Mock pedal, emulator
