import { countTiles, getTileRank, isSuitedTile, PLAYABLE_TILE_KINDS } from './tiles.js';
import type { TileKind } from './types.js';

export interface ConcealedSet {
  type: 'SEQUENCE' | 'TRIPLET';
  tiles: [TileKind, TileKind, TileKind];
}

export interface StandardDecomposition {
  kind: 'STANDARD';
  pair: TileKind;
  sets: ConcealedSet[];
}

export interface SevenPairsDecomposition {
  kind: 'SEVEN_PAIRS';
  pairs: TileKind[];
}

export type HandDecomposition = StandardDecomposition | SevenPairsDecomposition;

/**
 * Checks whether the 14-tile concealed hand (with 0 melds) is a valid Seven Pairs (七对).
 * Four identical tiles count as two pairs.
 */
export function isSevenPairs(concealedTiles: readonly TileKind[], meldCount: number): boolean {
  if (meldCount !== 0 || concealedTiles.length !== 14) return false;
  const counts = countTiles(concealedTiles);
  let pairCount = 0;
  for (let i = 0; i < PLAYABLE_TILE_KINDS; i++) {
    const c = counts[i]!;
    if (c === 0) continue;
    if (c % 2 !== 0) return false;
    pairCount += c / 2;
  }
  return pairCount === 7;
}

function collectSets(
  counts: number[],
  setsNeeded: number,
  current: ConcealedSet[],
  results: ConcealedSet[][],
): void {
  if (setsNeeded === 0) {
    results.push([...current]);
    return;
  }

  let first = -1;
  for (let i = 0; i < PLAYABLE_TILE_KINDS; i++) {
    if (counts[i]! > 0) {
      first = i;
      break;
    }
  }
  if (first === -1) return;

  // Try Triplet (刻子)
  if (counts[first]! >= 3) {
    counts[first]! -= 3;
    current.push({ type: 'TRIPLET', tiles: [first, first, first] });
    collectSets(counts, setsNeeded - 1, current, results);
    current.pop();
    counts[first]! += 3;
  }

  // Try Sequence (顺子)
  if (
    isSuitedTile(first) &&
    getTileRank(first) <= 7 &&
    counts[first + 1]! >= 1 &&
    counts[first + 2]! >= 1
  ) {
    counts[first]! -= 1;
    counts[first + 1]! -= 1;
    counts[first + 2]! -= 1;
    current.push({ type: 'SEQUENCE', tiles: [first, first + 1, first + 2] });
    collectSets(counts, setsNeeded - 1, current, results);
    current.pop();
    counts[first]! += 1;
    counts[first + 1]! += 1;
    counts[first + 2]! += 1;
  }
}

function canFormSetsFast(counts: number[], setsNeeded: number): boolean {
  if (setsNeeded === 0) return true;

  let first = -1;
  for (let i = 0; i < PLAYABLE_TILE_KINDS; i++) {
    if (counts[i]! > 0) {
      first = i;
      break;
    }
  }
  if (first === -1) return false;

  if (counts[first]! >= 3) {
    counts[first]! -= 3;
    if (canFormSetsFast(counts, setsNeeded - 1)) {
      counts[first]! += 3;
      return true;
    }
    counts[first]! += 3;
  }

  if (
    isSuitedTile(first) &&
    getTileRank(first) <= 7 &&
    counts[first + 1]! >= 1 &&
    counts[first + 2]! >= 1
  ) {
    counts[first]! -= 1;
    counts[first + 1]! -= 1;
    counts[first + 2]! -= 1;
    if (canFormSetsFast(counts, setsNeeded - 1)) {
      counts[first]! += 1;
      counts[first + 1]! += 1;
      counts[first + 2]! += 1;
      return true;
    }
    counts[first]! += 1;
    counts[first + 1]! += 1;
    counts[first + 2]! += 1;
  }

  return false;
}

/**
 * Fast boolean check for whether concealedTiles + meldCount forms a valid winning hand.
 * Standard 4 sets + 1 pair (Seven Pairs is disabled by default in Changshu Mahjong).
 */
export function canWin(
  concealedTiles: readonly TileKind[],
  meldCount: number,
  allowSevenPairs = false,
): boolean {
  const expectedLen = (4 - meldCount) * 3 + 2;
  if (concealedTiles.length !== expectedLen) return false;

  if (allowSevenPairs && isSevenPairs(concealedTiles, meldCount)) {
    return true;
  }

  const counts = countTiles(concealedTiles);
  const setsNeeded = 4 - meldCount;

  for (let i = 0; i < PLAYABLE_TILE_KINDS; i++) {
    if (counts[i]! >= 2) {
      counts[i]! -= 2;
      const ok = canFormSetsFast(counts, setsNeeded);
      counts[i]! += 2;
      if (ok) return true;
    }
  }
  return false;
}

/**
 * Finds all valid winning decompositions (standard 4 sets + 1 pair, and Seven Pairs only if enabled).
 */
export function decomposeWinningHand(
  concealedTiles: readonly TileKind[],
  meldCount: number,
  allowSevenPairs = false,
): HandDecomposition[] {
  const expectedLen = (4 - meldCount) * 3 + 2;
  if (concealedTiles.length !== expectedLen) return [];

  const decompositions: HandDecomposition[] = [];
  const counts = countTiles(concealedTiles);

  if (allowSevenPairs && isSevenPairs(concealedTiles, meldCount)) {
    const pairs: TileKind[] = [];
    for (let i = 0; i < PLAYABLE_TILE_KINDS; i++) {
      const c = counts[i]!;
      for (let k = 0; k < c / 2; k++) {
        pairs.push(i);
      }
    }
    decompositions.push({ kind: 'SEVEN_PAIRS', pairs });
  }

  const setsNeeded = 4 - meldCount;
  for (let pair = 0; pair < PLAYABLE_TILE_KINDS; pair++) {
    if (counts[pair]! >= 2) {
      counts[pair]! -= 2;
      const setLists: ConcealedSet[][] = [];
      collectSets(counts, setsNeeded, [], setLists);
      for (const sets of setLists) {
        decompositions.push({ kind: 'STANDARD', pair, sets });
      }
      counts[pair]! += 2;
    }
  }

  return decompositions;
}

/**
 * Returns all tile kinds (0..32) that would complete a winning hand when added to concealedTiles.
 */
export function getWaitingTiles(
  concealedTiles: readonly TileKind[],
  meldCount: number,
  allowSevenPairs = false,
): TileKind[] {
  const waiting: TileKind[] = [];
  const testHand = [...concealedTiles, 0];
  for (let tile = 0; tile < PLAYABLE_TILE_KINDS; tile++) {
    testHand[testHand.length - 1] = tile;
    if (canWin(testHand, meldCount, allowSevenPairs)) {
      waiting.push(tile);
    }
  }
  return waiting;
}
