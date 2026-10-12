# Hardware checks

Pedal behaviour the manuals leave unclear. Confirm each on a real Clean before release.

1. **Save via CC 111.** Does CC 111 = n save the current state to Slot n without the Alt Menu (CC 104) or held footswitches? Does a later PC n recall exactly that state?
2. **Factory Reset (CC 56).** What does it reset: Hidden Options only, all settings, or all Slots too? (Factory Reset is out of v1 until this is answered.)
3. **Shifty Response (CC 32).** What does value 2 do (the manual lists only 0/1 = ASR and 3+ = Envelope)? Where does it live on the pedal? Does it really have no effect outside the Shifty EQ mode (the Virtual Pedal notes this as unverified)?
4. **Swell CC 103 vs 105.** Do the two Swell CCs behave differently? On Lost+Found, 103 is the left footswitch and 105 is holding it, so the likely answer is 103 = AUX press and 105 = AUX hold.
5. **Hidden Options per Slot.** Are Hidden Options saved with a Slot, or are they global on the pedal?
6. **Footswitch states per Slot.** Are Bypass and a latched Swell saved with a Slot and restored on recall (as both footswitch states are on Lost+Found)? Does PC 0 (Live) leave them unchanged?
7. **Factory Slots.** What do the factory presets in Slots 1 and 2 contain?
8. **Hidden Option and New defaults.** The defaults are read by eye from the manual's figures: Gate Release, Swell In, Swell Out and User Release at noon; Gate Threshold at about 9 o'clock; Envelope Balance at about 8 o'clock. Envelope Type and Spread Routing can't be read from the figures and are assumed to be Analog and Both. Confirm these with the pedal's Hidden Options reset.
9. **Ramping on/off (CC 52) polarity.** The Clean manual says 0 = off and ≥1 = on, but on Lost+Found the same CC was measured inverted (0 = ramping on). Which is it on Clean?
10. **Dynamics zones.** The help names the zone Dynamics is in: compression below noon, limiting from noon, and sag from about 3 o'clock (CC 14 ≥ 102), a boundary read by eye from the manual. Where does sag become audible over MIDI?
