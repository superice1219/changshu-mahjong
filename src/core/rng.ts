/**
 * Deterministic Mulberry32 PRNG (100% pure TypeScript, zero external dependencies).
 * Suitable for reproducible simulations, replays, and unit tests.
 */
export interface SeededRng {
  /** Returns a floating-point number in [0, 1). */
  next(): number;
  /** Returns an integer in [0, max). */
  nextInt(max: number): number;
}

export function createSeededRng(seed: number): SeededRng {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const nextInt = (max: number): number => {
    if (max <= 0) {
      throw new Error(`nextInt requires max > 0, got ${max}`);
    }
    return Math.floor(next() * max);
  };

  return { next, nextInt };
}
