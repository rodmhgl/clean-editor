# Fork the Lost+Found editor rather than share a core

The Clean editor starts as a copy of the Lost+Found editor (rodmhgl/lost-found-editor) with its pedal map, model and panels replaced, not as a second pedal in that app nor as a consumer of an extracted shared package. With only two pedals we would be designing the shared abstraction from two examples, and a combined app would couple two release cycles; a fork ships fastest and keeps each pedal's model honest.

## Consequences

- Fixes to the generic parts (transport, Slot Map, Sync Status, Library, undo, PWA shell) must be ported by hand between the two repos.
- `src/model` and `src/midi` stay free of UI dependencies, and all pedal knowledge stays behind `src/midi/map.ts`, so a shared core can be extracted later (e.g. when a third pedal editor appears) by cutting that one seam.
