import { defineConfig } from 'vite';

// Local-only tool (docs/plan-decisions.md): the dev server binds to the
// localhost interface, and the build stays plain — no `base` override, no
// deploy configuration.
export default defineConfig({
  server: {
    host: 'localhost',
  },
});
