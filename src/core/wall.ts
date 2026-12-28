import { createSeededRng } from './rng.js';
import { PLAYABLE_TILE_KINDS, TILE, TOTAL_TILE_KINDS } from './tiles.js';
import type { TileKind } from './types.js';

/**
 * Generates the standard 144-tile Changshu Mahjong deck:
 * - 33 playable tile kinds (Wan/Tiao/Tong 1-9, Winds, Zhong, Fa) x 4 = 132
 * - 4 白板 (flower tiles in Changshu Mahjong) = 4
 * - 8 seasonal/floral flower tiles (春夏秋冬梅兰竹菊) x 1 = 8
 */
export function createStandardDeck(): TileKind[] {
  const deck: TileKind[] = [];
  for (let kind = 0; kind < PLAYABLE_TILE_KINDS; kind++) {
    for (let copy = 0; copy < 4; copy++) {
      deck.push(kind);
    }
  }
  // 4 copies of 白板 (flower tile)
  for (let copy = 0; copy < 4; copy++) {
    deck.push(TILE.BAI);
  }
  // 8 unique flower tiles (34..41)
  for (let flower = 34; flower < TOTAL_TILE_KINDS; flower++) {
    deck.push(flower);
  }
  return deck;
}

/**
 * Returns a deterministically shuffled 144-tile wall using Fisher-Yates shuffle.
 */
export function createShuffledWall(seed: number): TileKind[] {
  const deck = createStandardDeck();
  const rng = createSeededRng(seed);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = rng.nextInt(i + 1);
    const tmp = deck[i]!;
    deck[i] = deck[j]!;
    deck[j] = tmp;
  }
  return deck;
}
