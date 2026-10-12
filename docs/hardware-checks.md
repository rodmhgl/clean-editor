# Hardware checks

Pedal behaviour the manuals leave unclear. Confirm each on a real Clean before release.

## Open

11. **Shifty Response outside Shifty.** Does Shifty Response really have no effect outside the Shifty EQ mode (the Virtual Pedal notes this as unverified)? Split from #3.

## Resolved

1. **Save via CC 111.** Does CC 111 = n save the current state to Slot n without the Alt Menu (CC 104) or held footswitches? Does a later PC n recall exactly that state?
   - Yes to both.
2. **Factory Reset (CC 56).** What does it reset: Hidden Options only, all settings, or all Slots too?
   - Only the Live Hidden Options. Saved Slots are untouched. Ramp Speed is not a Hidden Option, so the editor assumes it is kept.
3. **Shifty Response (CC 32).** What does value 2 do (the manual lists only 0/1 = ASR and 3+ = Envelope)? Where does it live on the pedal?
   - Value 2 appears unused. Shifty Response has no control on the pedal: it is MIDI only.
4. **Swell CC 103 vs 105.** Do the two Swell CCs behave differently?
   - 103 = AUX press, 105 = AUX hold.
5. **Hidden Options per Slot.** Are Hidden Options saved with a Slot, or are they global on the pedal?
   - Saved with a Slot.
6. **Footswitch states per Slot.** Are Bypass and a latched Swell saved with a Slot and restored on recall? Does PC 0 (Live) leave them unchanged?
   - Both are saved with a Slot and restored on recall. PC 0 restores the last Live footswitch states.
7. **Factory Slots.** What do the factory presets in Slots 1 and 2 contain?
   - From MIDI dumps. Slot 2 is toggle left, Slot 1 is toggle right (SPEC.md §3.7). Neither uses ramping, so neither sets Ramp Speed (CC 20); assume 64 where one is needed. All dip switches are 0 in both.

   | Param | CC | Slot 2 (Left) | Slot 1 (Right) |
   | --- | --- | --- | --- |
   | Bypass | 102 | 1 | 1 |
   | Swell | 103 | 0 | 0 |
   | Dynamics | 14 | 80 | 52 |
   | Sensitivity | 15 | 64 | 64 |
   | Wet | 16 | 127 | 81 |
   | Attack | 17 | 47 | 64 |
   | EQ | 18 | 64 | 79 |
   | Dry | 19 | 0 | 0 |
   | Release | 21 | 1 | 1 |
   | Mode | 22 | 2 | 3 |
   | Physics | 23 | 2 | 2 |
   | Gate Release | 24 | 64 | 64 |
   | Gate Threshold | 25 | 26 | 26 |
   | Swell In | 26 | 64 | 64 |
   | User Release | 27 | 64 | 64 |
   | Envelope Balance | 28 | 0 | 0 |
   | Swell Out | 29 | 64 | 64 |
   | Envelope Type | 31 | 1 | 1 |
   | Shifty Response | 32 | 3 | 3 |
   | Spread Routing | 33 | 2 | 2 |

8. **Hidden Option and New defaults.** Confirm the Hidden Option defaults, and the New knob defaults read by eye from the manual.
   - Hidden Options, from MIDI dumps: Gate Release 64, Gate Threshold 26, Swell In 64, User Release 64, Envelope Balance 0, Swell Out 64, Envelope Type 1 (Analog), Shifty Response 3 (Envelope), Spread Routing 2 (Both). Ramp Speed: 64 (agreed).
   - New keeps the manual's "safe space" knob values.
9. **Ramping on/off (CC 52) polarity.** The Clean manual says 0 = off and ≥1 = on, but on Lost+Found the same CC was measured inverted (0 = ramping on). Which is it on Clean?
   - As the manual says: 0 = off, ≥1 = on.
10. **Dynamics zones.** The help names the zone Dynamics is in: compression below noon, limiting from noon, and sag from about 3 o'clock (CC 14 ≥ 102), a boundary read by eye from the manual. Where does sag become audible over MIDI?
   - Sag is clearly heard in the last 20% of the sweep, from about 105, and faintly below that. The editor keeps 102 as the boundary.
