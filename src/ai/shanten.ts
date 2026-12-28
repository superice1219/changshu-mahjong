import { countTiles, PLAYABLE_TILE_KINDS } from '../core/tiles.js';
import type { TileKind } from '../core/types.js';

export interface ShantenResult {
  shanten: number;
  standardShanten: number;
  sevenPairsShanten: number;
}

export interface UkeireResult {
  shanten: number;
  ukeire: number;
  effectiveTiles: TileKind[];
}

/**
 * Memoization cache for single-suit (9 ranks, counts 0..4) mentsu/taatsu extraction.
 * Key is a base-5 integer in [0, 5^9 - 1] = [0, 1_953_124].
 * Value is Int8Array(5) where arr[m] = max taatsu achievable with m mentsu (-1 if unreachable).
 */
const SUIT_CACHE_LIMIT = 50_000;
const suitCache = new Map<number, Int8Array>();

function encodeSuitKey(counts: readonly number[], offset: number): number {
  let key = 0;
  for (let i = 0; i < 9; i++) {
    key = key * 5 + counts[offset + i]!;
  }
  return key;
}

function searchSuit(
  c: number[],
  idx: number,
  mentsu: number,
  taatsu: number,
  bestTaatsuByMentsu: Int8Array,
): void {
  while (idx < 9 && c[idx]! === 0) {
    idx++;
  }
  if (idx >= 9) {
    if (mentsu <= 4 && taatsu > bestTaatsuByMentsu[mentsu]!) {
      bestTaatsuByMentsu[mentsu] = taatsu;
    }
    return;
  }

  // 1. Triplet (刻子)
  if (c[idx]! >= 3) {
    c[idx]! -= 3;
    searchSuit(c, idx, mentsu + 1, taatsu, bestTaatsuByMentsu);
    c[idx]! += 3;
  }

  // 2. Sequence (顺子)
  if (idx <= 6 && c[idx]! >= 1 && c[idx + 1]! >= 1 && c[idx + 2]! >= 1) {
    c[idx]! -= 1;
    c[idx + 1]! -= 1;
    c[idx + 2]! -= 1;
    searchSuit(c, idx, mentsu + 1, taatsu, bestTaatsuByMentsu);
    c[idx]! += 1;
    c[idx + 1]! += 1;
    c[idx + 2]! += 1;
  }

  // 3. Pair taatsu (对子搭子)
  if (c[idx]! >= 2) {
    c[idx]! -= 2;
    searchSuit(c, idx, mentsu, taatsu + 1, bestTaatsuByMentsu);
    c[idx]! += 2;
  }

  // 4. Adjacent taatsu (两面/边张)
  if (idx <= 7 && c[idx]! >= 1 && c[idx + 1]! >= 1) {
    c[idx]! -= 1;
    c[idx + 1]! -= 1;
    searchSuit(c, idx, mentsu, taatsu + 1, bestTaatsuByMentsu);
    c[idx]! += 1;
    c[idx + 1]! += 1;
  }

  // 5. Kanchan taatsu (嵌张)
  if (idx <= 6 && c[idx]! >= 1 && c[idx + 2]! >= 1) {
    c[idx]! -= 1;
    c[idx + 2]! -= 1;
    searchSuit(c, idx, mentsu, taatsu + 1, bestTaatsuByMentsu);
    c[idx]! += 1;
    c[idx + 2]! += 1;
  }

  // 6. Leave current tile(s) as isolated and move to next rank
  searchSuit(c, idx + 1, mentsu, taatsu, bestTaatsuByMentsu);
}

function evaluateSuit(counts: readonly number[], offset: number): Int8Array {
  const key = encodeSuitKey(counts, offset);
  const cached = suitCache.get(key);
  if (cached) return cached;

  const result = new Int8Array(5);
  result.fill(-1);
  const local = [
    counts[offset]!,
    counts[offset + 1]!,
    counts[offset + 2]!,
    counts[offset + 3]!,
    counts[offset + 4]!,
    counts[offset + 5]!,
    counts[offset + 6]!,
    counts[offset + 7]!,
    counts[offset + 8]!,
  ];

  searchSuit(local, 0, 0, 0, result);

  if (suitCache.size < SUIT_CACHE_LIMIT) {
    suitCache.set(key, result);
  }
  return result;
}

function bestStandardWithoutPair(counts: readonly number[], slots: number): number {
  const wan = evaluateSuit(counts, 0);
  const tiao = evaluateSuit(counts, 9);
  const tong = evaluateSuit(counts, 18);

  let honorMentsu = 0;
  let honorTaatsu = 0;
  for (let i = 27; i < PLAYABLE_TILE_KINDS; i++) {
    const c = counts[i]!;
    if (c >= 3) {
      honorMentsu += 1;
    } else if (c === 2) {
      honorTaatsu += 1;
    }
  }

  let bestScore = 0;

  for (let mw = 0; mw <= 4; mw++) {
    const tw = wan[mw]!;
    if (tw < 0) continue;
    for (let mt = 0; mt <= 4 - mw; mt++) {
      const tt = tiao[mt]!;
      if (tt < 0) continue;
      for (let mb = 0; mb <= 4 - mw - mt; mb++) {
        const tb = tong[mb]!;
        if (tb < 0) continue;

        const totalM = honorMentsu + mw + mt + mb;
        const clampedM = totalM > slots ? slots : totalM;
        const rawT = honorTaatsu + tw + tt + tb;
        const maxT = slots - clampedM;
        const clampedT = rawT > maxT ? maxT : rawT;
        const score = 2 * clampedM + clampedT;
        if (score > bestScore) {
          bestScore = score;
        }
      }
    }
  }

  return bestScore;
}

/**
 * Calculates standard (4 sets + 1 pair) shanten from a 34-length tile count array.
 * Returns -1 for a complete winning hand, 0 for tenpai, 1 for 1-shanten, etc.
 */
export function calculateStandardShantenFromCounts(
  counts: number[],
  meldCount: number,
): number {
  const slots = 4 - meldCount;
  let bestScore = bestStandardWithoutPair(counts, slots);

  // Try extracting each available pair as the head (将)
  for (let p = 0; p < PLAYABLE_TILE_KINDS; p++) {
    if (counts[p]! >= 2) {
      counts[p]! -= 2;
      const score = 1 + bestStandardWithoutPair(counts, slots);
      counts[p]! += 2;
      if (score > bestScore) {
        bestScore = score;
      }
    }
  }

  return 8 - 2 * meldCount - bestScore;
}

/**
 * Calculates Seven Pairs (七对) shanten from a 34-length tile count array.
 * Consistent with hu.ts where 4 of a kind counts as 2 pairs.
 * Returns Infinity if meldCount > 0.
 */
export function calculateSevenPairsShantenFromCounts(
  counts: readonly number[],
  meldCount: number,
): number {
  if (meldCount > 0) return Infinity;
  let pairs = 0;
  for (let i = 0; i < PLAYABLE_TILE_KINDS; i++) {
    pairs += Math.floor(counts[i]! / 2);
  }
  return 6 - pairs;
}

/**
 * Computes standard shanten (and seven pairs shanten when allowSevenPairs is enabled).
 * In authentic Changshu Mahjong, allowSevenPairs defaults to false (no 七对).
 */
export function calculateShantenFromCounts(
  counts: number[],
  meldCount: number,
  allowSevenPairs = false,
): ShantenResult {
  const standardShanten = calculateStandardShantenFromCounts(counts, meldCount);
  const sevenPairsShanten = allowSevenPairs
    ? calculateSevenPairsShantenFromCounts(counts, meldCount)
    : Infinity;
  return {
    shanten: Math.min(standardShanten, sevenPairsShanten),
    standardShanten,
    sevenPairsShanten,
  };
}

export function calculateShanten(
  concealedTiles: readonly TileKind[],
  meldCount: number,
  allowSevenPairs = false,
): ShantenResult {
  const counts = countTiles(concealedTiles);
  return calculateShantenFromCounts(counts, meldCount, allowSevenPairs);
}

/**
 * Calculates effective tiles (进张数 / ukeire) for a (3k+1)-tile concealed hand
 * given visible tile counts (own hand + discards + public melds).
 */
export function calculateUkeire(
  counts: number[],
  meldCount: number,
  visibleCounts: readonly number[],
  allowSevenPairs = false,
): UkeireResult {
  const baseShanten = calculateShantenFromCounts(counts, meldCount, allowSevenPairs).shanten;
  let ukeire = 0;
  const effectiveTiles: TileKind[] = [];

  for (let tile = 0; tile < PLAYABLE_TILE_KINDS; tile++) {
    const remaining = 4 - visibleCounts[tile]!;
    if (remaining <= 0) continue;

    counts[tile]! += 1;
    const nextShanten = calculateShantenFromCounts(counts, meldCount, allowSevenPairs).shanten;
    counts[tile]! -= 1;

    if (nextShanten < baseShanten) {
      ukeire += remaining;
      effectiveTiles.push(tile);
    }
  }

  return {
    shanten: baseShanten,
    ukeire,
    effectiveTiles,
  };
}
