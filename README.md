# WebMIDIBoard

WebMIDIBoard is a browser-based WebMIDI editor for the Kurzweil MIDIBoard, built on the [Web MIDI API](https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API).

> **Status: early development.** This repository currently holds the open source foundation (license, contribution guide, CI, and agent documentation). Application code will land here as the project is built.

## Browser support

The Web MIDI API is currently supported by Chrome and Edge on desktop. Safari and Firefox do not support it yet, so a Chromium-based browser is required to use or test the app.

## Getting started

Working on the project needs a recent Node.js (22.12+, 24, or 26+; a current LTS is recommended) and a Chromium-based desktop browser (see [Browser support](#browser-support)).

```sh
npm install    # install the development toolchain (Vite, TypeScript, Vitest — dev-only)
npm run dev    # start the local dev server on localhost
```

The development toolchain is in place; the editor UI and its WebMIDI transport are landing over time, so the app itself is still under construction.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for how to get involved.

If you are an AI/LLM coding agent working in this repository, read [AGENTS.md](AGENTS.md) first and follow it for all changes.

## Security

Please report security issues using the guidelines in [SECURITY.md](SECURITY.md) rather than opening a public issue.

## License

WebMIDIBoard is licensed under the GNU General Public License v3.0 — see [LICENSE](LICENSE).
