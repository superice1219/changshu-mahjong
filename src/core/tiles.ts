import type { Suit, TileKind, WindIndex } from './types.js';

export const TOTAL_TILE_KINDS = 42;
/**
 * Playable non-flower tile kinds (0..32):
 * Wan (0..8), Tiao (9..17), Tong (18..26), Winds (27..30), Zhong (31), Fa (32).
 * In Changshu Mahjong, 白板 (33) is a flower tile alongside 春夏秋冬梅兰竹菊 (34..41).
 */
export const PLAYABLE_TILE_KINDS = 33; // 0..32
export const TOTAL_DECK_SIZE = 144;

export const TILE = {
  // Wan (万) 0..8
  W1: 0, W2: 1, W3: 2, W4: 3, W5: 4, W6: 5, W7: 6, W8: 7, W9: 8,
  // Tiao (条) 9..17
  T1: 9, T2: 10, T3: 11, T4: 12, T5: 13, T6: 14, T7: 15, T8: 16, T9: 17,
  // Tong (筒) 18..26
  B1: 18, B2: 19, B3: 20, B4: 21, B5: 22, B6: 23, B7: 24, B8: 25, B9: 26,
  // Winds (风) 27..30
  EAST: 27, SOUTH: 28, WEST: 29, NORTH: 30,
  // Dragons (箭) 31..33
  ZHONG: 31, FA: 32, BAI: 33,
  // Flowers (花) 34..41
  SPRING: 34, SUMMER: 35, AUTUMN: 36, WINTER: 37,
  PLUM: 38, ORCHID: 39, BAMBOO: 40, CHRYSANTHEMUM: 41,
} as const;

export const TILE_NAMES_ZH: readonly string[] = [
  '一万', '二万', '三万', '四万', '五万', '六万', '七万', '八万', '九万',
  '一条', '二条', '三条', '四条', '五条', '六条', '七条', '八条', '九条',
  '一筒', '二筒', '三筒', '四筒', '五筒', '六筒', '七筒', '八筒', '九筒',
  '东风', '南风', '西风', '北风',
  '红中', '发财', '白板',
  '春', '夏', '秋', '冬', '梅', '兰', '竹', '菊',
];

export const TILE_CODES: readonly string[] = [
  '1m', '2m', '3m', '4m', '5m', '6m', '7m', '8m', '9m',
  '1s', '2s', '3s', '4s', '5s', '6s', '7s', '8s', '9s',
  '1p', '2p', '3p', '4p', '5p', '6p', '7p', '8p', '9p',
  'E', 'S', 'W', 'N',
  'Z', 'F', 'B',
  'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8',
];

export function isFlowerTile(kind: TileKind): boolean {
  return kind >= 33 && kind <= 41;
}

export function isSuitedTile(kind: TileKind): boolean {
  return kind >= 0 && kind <= 26;
}

export function isWindTile(kind: TileKind): boolean {
  return kind >= 27 && kind <= 30;
}

export function isDragonTile(kind: TileKind): boolean {
  return kind === 31 || kind === 32;
}

export function isHonorTile(kind: TileKind): boolean {
  return kind >= 27 && kind <= 32;
}

export function getTileSuit(kind: TileKind): Suit {
  if (kind >= 0 && kind <= 8) return 'wan';
  if (kind >= 9 && kind <= 17) return 'tiao';
  if (kind >= 18 && kind <= 26) return 'tong';
  if (kind >= 27 && kind <= 30) return 'wind';
  if (kind === 31 || kind === 32) return 'dragon';
  if (kind >= 33 && kind <= 41) return 'flower';
  throw new Error(`Invalid tile kind: ${kind}`);
}

/** Returns 1..9 for suited tiles, or 0 for honors/flowers. */
export function getTileRank(kind: TileKind): number {
  if (!isSuitedTile(kind)) return 0;
  return (kind % 9) + 1;
}

/**
 * Checks whether a flower tile is a "seat flower" (正花) for the given seat wind:
 * - East (0): Spring (34), Plum (38)
 * - South (1): Summer (35), Orchid (39)
 * - West (2): Autumn (36), Bamboo (40)
 * - North (3): Winter (37), Chrysanthemum (41)
 * Note: 白板 (33) is a universal flower (always 1 flower, not a seat flower).
 */
export function isSeatFlower(kind: TileKind, seatWind: WindIndex): boolean {
  if (kind < 34 || kind > 41) return false;
  return (kind - 34) % 4 === seatWind;
}

export function tileToString(kind: TileKind): string {
  return TILE_NAMES_ZH[kind] ?? `Unknown(${kind})`;
}

export function tileToCode(kind: TileKind): string {
  return TILE_CODES[kind] ?? `?${kind}`;
}

export function sortTiles(tiles: TileKind[]): TileKind[] {
  return [...tiles].sort((a, b) => a - b);
}

export function countTiles(tiles: readonly TileKind[]): number[] {
  const counts = new Array<number>(PLAYABLE_TILE_KINDS).fill(0);
  for (const t of tiles) {
    if (t >= 0 && t < PLAYABLE_TILE_KINDS) {
      counts[t] = (counts[t] ?? 0) + 1;
    }
  }
  return counts;
}
