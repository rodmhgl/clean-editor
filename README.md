# Clean Editor

A free, open-source editor and controller for the Clean stereo dynamics pedal. It runs in the browser (Chrome/Edge, via Web MIDI).

> **Not affiliated with Chase Bliss.** "Clean" is used only to describe compatibility. This project uses none of their names, logos or artwork.

## Try it

The latest build from `main` is published at <https://rodmhgl.github.io/clean-editor/>. It works without a MIDI device: the built-in Virtual Pedal stands in for the hardware. Chrome and Edge offer to install it as an app (Settings → App → Install), which gives it its own window and lets it open offline.

## Status

Early development: forked from the [Lost+Found editor](https://github.com/rodmhgl/lost-found-editor) (commit `2b04e2d`, see [ADR 0001](docs/adr/0001-fork-lost-found-editor.md)) and still behaves as that editor does until the Clean pedal map is swapped in. See [SPEC.md](SPEC.md), the domain glossary in [CONTEXT.md](CONTEXT.md) and the open [hardware checks](docs/hardware-checks.md).

## Development

Requires Node 20+.

```sh
npm install
npm run dev         # start the app on http://localhost:5173
npm run typecheck
npm test            # Vitest unit tests
npx playwright install chromium   # once
npm run e2e         # Playwright tests against the Virtual Pedal
npm run render-icons  # after editing public/icon*.svg
```

The service worker exists only in the build (`npm run build && npm run preview`), never under `npm run dev`.

## Deployment

CI (`.github/workflows/ci.yml`) publishes the browser build to GitHub Pages on every push to `main`, once the tests pass. The repository's Pages source must be set to "GitHub Actions".

## Reference manuals

The pedal manual and MIDI manual are published by Chase Bliss on their [manuals page](https://www.chasebliss.com/manuals). They are not redistributed here. For local development, put the PDFs in the repo root as `Clean_Manual_Pedal_Chase+Bliss.pdf` and `Clean_Midi+Manual_Pedal_Chase+Bliss.pdf`, where `.gitignore` excludes them.

## License

MIT
