# Plan decisions (final)

Recorded by plan step 01. The maintainer has chosen the defaults; every entry below is
**final**. Do not re-litigate them in later steps.

These decisions supersede AGENTS.md's "dependencies need explicit approval" rule **only for
the three dev-dependencies listed** (Vite, TypeScript, Vitest). Any other dependency —
runtime or dev, npm or GitHub Action — still requires explicit maintainer approval.

| Decision | Final |
| --- | --- |
| Stack | TypeScript + Vite + Vitest, dependency-free vanilla-DOM UI (AGENTS.md default) |
| Approved dev-dependencies | Vite, TypeScript, Vitest. **Nothing else** (no happy-dom, no Playwright) |
| UI framework | None. Forms are schema-generated, so vanilla DOM is sufficient |
| UI testing | Vitest only: pure view-model functions plus FakeTransport integration tests; no DOM-emulation library or browser-automation tool |
| v2.x dumps (8192-nibble stream, §6.4) | Detect and **refuse to write**; no cross-version import |
| Run mode | Local only (`npm run dev` / `preview` on `localhost`); no deployment |
