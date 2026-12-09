import { describe, expect, it } from 'vitest';

// Trivial smoke test (plan step 12): proves the Vitest + TypeScript toolchain
// (steps 11–12) runs end to end. Real tests land with the code they cover.
describe('toolchain smoke test', () => {
  it('runs under Vitest', () => {
    expect(1 + 1).toBe(2);
  });
});
