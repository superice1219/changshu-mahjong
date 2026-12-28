import { describe, expect, it } from 'vitest';
import {
  GameEngine,
  TILE,
  type Action,
  type PlayerId,
  type TileKind,
} from '../src/core/index.js';
import { runMatch, type IAgent } from '../src/ai/index.js';

/**
 * Helper to build a deterministic wall:
 * - First 53 tiles: p0(13), p1(13), p2(13), p3(13), dealerExtra(1)
 * - Middle tiles: drawn from head in order
 * - Tail tiles: drawn from tail in reverse order (last element popped first)
 */
function buildWall(params: {
  p0: TileKind[];
  p1: TileKind[];
  p2: TileKind[];
  p3: TileKind[];
  dealerExtra: TileKind;
  headDraws?: TileKind[];
  tailDrawsInPopOrder?: TileKind[];
}): TileKind[] {
  const { p0, p1, p2, p3, dealerExtra, headDraws = [], tailDrawsInPopOrder = [] } = params;
  if (p0.length !== 13 || p1.length !== 13 || p2.length !== 13 || p3.length !== 13) {
    throw new Error('Each player must have exactly 13 initial tiles');
  }
  const filler = new Array<TileKind>(20).fill(TILE.B9);
  const tailReversed = [...tailDrawsInPopOrder].reverse();
  return [...p0, ...p1, ...p2, ...p3, dealerExtra, ...headDraws, ...filler, ...tailReversed];
}

function stepAction(engine: GameEngine, action: Action): void {
  engine.step(action);
}

describe('Changshu Mahjong Core Rules (GameEngine)', () => {
  it('handles continuous flower replacement (连续补花) on initial deal and mid-game draw', () => {
    const wall = buildWall({
      // Player 0 starts with 2 flowers (SPRING, BAI — 白板 is a flower tile!)
      p0: [
        TILE.SPRING, TILE.BAI,
        TILE.W1, TILE.W2, TILE.W3, TILE.W4, TILE.W5, TILE.W6,
        TILE.T1, TILE.T2, TILE.T3, TILE.B1, TILE.B2,
      ],
      p1: [
        TILE.W1, TILE.W3, TILE.W5, TILE.W7, TILE.W9,
        TILE.T1, TILE.T3, TILE.T5, TILE.T7, TILE.T9,
        TILE.B1, TILE.B3, TILE.B5,
      ],
      p2: [
        TILE.W2, TILE.W4, TILE.W6, TILE.W8, TILE.T2,
        TILE.T4, TILE.T6, TILE.T8, TILE.B2, TILE.B4,
        TILE.B6, TILE.B8, TILE.EAST,
      ],
      p3: [
        TILE.W1, TILE.W2, TILE.W4, TILE.W5, TILE.W7,
        TILE.T1, TILE.T2, TILE.T4, TILE.T5, TILE.T7,
        TILE.B1, TILE.B2, TILE.SOUTH,
      ],
      dealerExtra: TILE.B3,
      // Next head draw (for player 1) is a flower (WINTER)!
      headDraws: [TILE.WINTER],
      // Tail replacements popped in order:
      // 1) For p0's SPRING -> gets AUTUMN (another flower!) -> chained replacement gets PLUM (another flower!) -> gets WEST (playable!)
      // 2) For p0's SUMMER -> gets NORTH (playable!)
      // 3) For p1's mid-game WINTER -> gets ORCHID (another flower!) -> gets ZHONG (playable!)
      tailDrawsInPopOrder: [
        TILE.AUTUMN,
        TILE.PLUM,
        TILE.WEST,
        TILE.NORTH,
        TILE.ORCHID,
        TILE.ZHONG,
      ],
    });

    const engine = GameEngine.createGame({ dealerId: 0, initialWall: wall });
    const stateAfterDeal = engine.getState();

    // Player 0 should have 4 revealed flowers (SPRING, AUTUMN, PLUM, BAI) and 14 playable tiles (no BAI in hand!)
    expect(stateAfterDeal.players[0].flowers).toEqual([
      TILE.SPRING,
      TILE.AUTUMN,
      TILE.PLUM,
      TILE.BAI,
    ]);
    expect(stateAfterDeal.players[0].hand).not.toContain(TILE.BAI);
    expect(stateAfterDeal.players[0].hand).toHaveLength(14);
    expect(stateAfterDeal.players[0].hand).toContain(TILE.WEST);
    expect(stateAfterDeal.players[0].hand).toContain(TILE.NORTH);

    // Player 0 discards WEST -> no one claims -> Player 1 draws from head (WINTER -> ORCHID -> ZHONG)
    stepAction(engine, { type: 'DISCARD', playerId: 0, tile: TILE.WEST });
    const stateAfterP1Draw = engine.getState();

    expect(stateAfterP1Draw.currentPlayer).toBe(1);
    expect(stateAfterP1Draw.players[1].flowers).toEqual([TILE.WINTER, TILE.ORCHID]);
    expect(stateAfterP1Draw.players[1].hand).toHaveLength(14);
    expect(stateAfterP1Draw.players[1].hand).toContain(TILE.ZHONG);
  });

  it('enforces 漏胡 (missed hu) within the same round and clears it after own draw', () => {
    // Player 1 is tenpai waiting on W1 (menqing, so rawTotal >= 2 meets DianPao threshold)
    const wall = buildWall({
      p0: [
        TILE.W1, TILE.W8, TILE.W9, TILE.T1, TILE.T3, TILE.T5,
        TILE.T7, TILE.T9, TILE.B2, TILE.B4, TILE.B6, TILE.EAST, TILE.SOUTH,
      ],
      p1: [
        TILE.W2, TILE.W3, TILE.W4, TILE.W5, TILE.W6,
        TILE.T2, TILE.T3, TILE.T4, TILE.B5, TILE.B6, TILE.B7,
        TILE.ZHONG, TILE.ZHONG,
      ], // Wait on W1 or W4 or W7
      p2: [
        TILE.W1, TILE.W1, TILE.T1, TILE.T8, TILE.T9, TILE.B1,
        TILE.B2, TILE.B8, TILE.B9, TILE.WEST, TILE.WEST, TILE.NORTH, TILE.NORTH,
      ],
      p3: [
        TILE.W8, TILE.W9, TILE.T1, TILE.T8, TILE.T9, TILE.B1,
        TILE.B2, TILE.B8, TILE.B9, TILE.FA, TILE.FA, TILE.EAST, TILE.EAST,
      ],
      dealerExtra: TILE.SOUTH,
      headDraws: [TILE.NORTH, TILE.WEST, TILE.FA, TILE.NORTH, TILE.EAST, TILE.SOUTH],
    });

    const engine = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: wall,
    });

    // 1. Player 0 discards W1 -> Player 1 can HU, chooses PASS (triggers 漏胡 on W1)
    stepAction(engine, { type: 'DISCARD', playerId: 0, tile: TILE.W1 });
    const p1Legal1 = engine.getLegalActions(1);
    expect(p1Legal1.some((a) => a.type === 'HU' && a.tile === TILE.W1)).toBe(true);
    stepAction(engine, { type: 'PASS', playerId: 1 });

    // Player 1 draws NORTH -> wait: drawing immediately clears 漏胡!
    // To test 漏胡 BEFORE Player 1's next draw, let Player 2 be the one waiting on W1 instead:
    // Let's verify using a setup where Player 3 is waiting on W1:
    // P0 discards W1 -> P3 passes -> P1 discards W1 -> P3 MUST NOT be able to HU!
    const wall2 = buildWall({
      p0: [
        TILE.W1, TILE.W8, TILE.W9, TILE.T1, TILE.T3, TILE.T5,
        TILE.T7, TILE.T9, TILE.B2, TILE.B4, TILE.B6, TILE.EAST, TILE.SOUTH,
      ],
      p1: [
        TILE.W1, TILE.W8, TILE.W9, TILE.T1, TILE.T3, TILE.T5,
        TILE.T7, TILE.T9, TILE.B2, TILE.B4, TILE.B6, TILE.WEST, TILE.NORTH,
      ],
      p2: [
        TILE.W1, TILE.W8, TILE.W9, TILE.T1, TILE.T3, TILE.T5,
        TILE.T7, TILE.T9, TILE.B2, TILE.B4, TILE.B6, TILE.FA, TILE.NORTH,
      ],
      p3: [
        TILE.W2, TILE.W3, TILE.W4, TILE.W5, TILE.W6,
        TILE.T2, TILE.T3, TILE.T4, TILE.B5, TILE.B6, TILE.B7,
        TILE.ZHONG, TILE.ZHONG,
      ], // Menqing tenpai waiting on W1
      dealerExtra: TILE.SOUTH,
      // P1 draws EAST, P2 draws EAST, P3 draws NORTH, P0 draws WEST, P1 draws WEST
      headDraws: [TILE.EAST, TILE.EAST, TILE.NORTH, TILE.WEST, TILE.WEST],
    });

    // Default behavior (enableMissedHu: false): passing on P0's W1 does NOT block winning on P1's W1
    const engineNoLock = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: [...wall2],
    });
    stepAction(engineNoLock, { type: 'DISCARD', playerId: 0, tile: TILE.W1 });
    expect(engineNoLock.getLegalActions(3).some((a) => a.type === 'HU')).toBe(true);
    stepAction(engineNoLock, { type: 'PASS', playerId: 3 });
    expect(engineNoLock.getState().players[3].missedHuTiles).toEqual([]);
    stepAction(engineNoLock, { type: 'DISCARD', playerId: 1, tile: TILE.W1 });
    expect(engineNoLock.getLegalActions(3).some((a) => a.type === 'HU' && a.tile === TILE.W1)).toBe(true);

    // Optional strict missed-hu mode (enableMissedHu: true)
    const engine2 = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      enableMissedHu: true,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: wall2,
    });

    // Turn 1: P0 discards W1 -> P3 can HU, chooses PASS -> W1 added to P3.missedHuTiles
    stepAction(engine2, { type: 'DISCARD', playerId: 0, tile: TILE.W1 });
    expect(engine2.getLegalActions(3).some((a) => a.type === 'HU')).toBe(true);
    stepAction(engine2, { type: 'PASS', playerId: 3 });
    expect(engine2.getState().players[3].missedHuTiles).toContain(TILE.W1);

    // Turn 2: P1 discards W1 -> P3 MUST NOT have HU (still in 漏胡!)
    stepAction(engine2, { type: 'DISCARD', playerId: 1, tile: TILE.W1 });
    expect(engine2.getLegalActions(3)).toEqual([]); // No HU offered!
    expect(engine2.getState().currentPlayer).toBe(2);

    // Turn 3: P2 discards EAST -> P3 draws NORTH (漏胡 CLEARED!)
    stepAction(engine2, { type: 'DISCARD', playerId: 2, tile: TILE.EAST });
    expect(engine2.getState().currentPlayer).toBe(3);
    expect(engine2.getState().players[3].missedHuTiles).toEqual([]);

    // P3 discards NORTH -> P0 discards WEST -> P1 discards EAST -> P2 discards W1 -> P3 CAN HU NOW!
    stepAction(engine2, { type: 'DISCARD', playerId: 3, tile: TILE.NORTH });
    stepAction(engine2, { type: 'DISCARD', playerId: 0, tile: TILE.WEST });
    stepAction(engine2, { type: 'DISCARD', playerId: 1, tile: TILE.WEST });
    stepAction(engine2, { type: 'DISCARD', playerId: 2, tile: TILE.W1 });

    const p3LegalAfterClear = engine2.getLegalActions(3);
    expect(p3LegalAfterClear.some((a) => a.type === 'HU' && a.tile === TILE.W1)).toBe(true);
    stepAction(engine2, { type: 'HU', playerId: 3, tile: TILE.W1, winType: 'DIAN_PAO' });
    expect(engine2.isFinished()).toBe(true);
    expect(engine2.getResult()!.winners[0]!.winnerId).toBe(3);
  });

  it('triggers 承包 (Cheng Bao) when Player 0 feeds Player 1 three melds and Player 1 wins', () => {
    const wall = buildWall({
      // Player 0 has W1, T1, B1 to feed Player 1 three PENGs!
      p0: [
        TILE.W1, TILE.T1, TILE.B1,
        TILE.W8, TILE.W9, TILE.T8, TILE.T9, TILE.B8, TILE.B9,
        TILE.SOUTH, TILE.WEST, TILE.NORTH, TILE.FA,
      ],
      // Player 1 has pairs of W1, T1, B1, plus a complete set W5-W6-W7 and pair ZHONG-ZHONG,
      // plus 3 junk tiles to discard after each PENG, leaving tenpai on W8/W9?
      // Better: 2xW1, 2xT1, 2xB1, W5, W6, ZHONG, ZHONG, EAST, SOUTH, NORTH (13 tiles)
      // After 3 PENGs (consuming 6 tiles) and 3 discards (EAST, SOUTH, NORTH),
      // P1 holds [W5, W6, ZHONG, ZHONG] (4 tiles) -> tenpai on W4 or W7!
      p1: [
        TILE.W1, TILE.W1,
        TILE.T1, TILE.T1,
        TILE.B1, TILE.B1,
        TILE.W5, TILE.W6,
        TILE.ZHONG, TILE.ZHONG,
        TILE.EAST, TILE.SOUTH, TILE.NORTH,
      ],
      // Player 2 holds W7 to discard and deal into Player 1!
      p2: [
        TILE.W7, TILE.W8, TILE.W9, TILE.T2, TILE.T4, TILE.T6,
        TILE.B2, TILE.B4, TILE.B6, TILE.EAST, TILE.SOUTH, TILE.WEST, TILE.NORTH,
      ],
      p3: [
        TILE.W2, TILE.W3, TILE.W8, TILE.T2, TILE.T4, TILE.T6,
        TILE.B2, TILE.B4, TILE.B6, TILE.EAST, TILE.WEST, TILE.NORTH, TILE.FA,
      ],
      dealerExtra: TILE.SPRING, // Give P0 a flower? Better give junk B9
      // Head draws for P2, P3, P0, P2, P3, P0, P2
      headDraws: [
        TILE.FA, TILE.FA, TILE.WEST, // round 1 -> P0 turn
        TILE.FA, TILE.FA, TILE.WEST, // round 2 -> P0 turn
        TILE.FA,                     // P2 draw before discarding W7
      ],
      tailDrawsInPopOrder: [TILE.B9],
    });

    const engine = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: wall,
    });

    // Feed #1: P0 discards W1 -> P1 PENG -> P1 discards EAST
    stepAction(engine, { type: 'DISCARD', playerId: 0, tile: TILE.W1 });
    stepAction(engine, { type: 'PENG', playerId: 1, tile: TILE.W1 });
    stepAction(engine, { type: 'DISCARD', playerId: 1, tile: TILE.EAST });
    // P2, P3 discard junk -> back to P0
    stepAction(engine, { type: 'DISCARD', playerId: 2, tile: TILE.FA });
    stepAction(engine, { type: 'DISCARD', playerId: 3, tile: TILE.FA });

    // Feed #2: P0 discards T1 -> P1 PENG -> P1 discards SOUTH
    stepAction(engine, { type: 'DISCARD', playerId: 0, tile: TILE.T1 });
    stepAction(engine, { type: 'PENG', playerId: 1, tile: TILE.T1 });
    stepAction(engine, { type: 'DISCARD', playerId: 1, tile: TILE.SOUTH });
    stepAction(engine, { type: 'DISCARD', playerId: 2, tile: TILE.FA });
    stepAction(engine, { type: 'DISCARD', playerId: 3, tile: TILE.FA });

    // Feed #3: P0 discards B1 -> P1 PENG -> P1 discards NORTH
    stepAction(engine, { type: 'DISCARD', playerId: 0, tile: TILE.B1 });
    stepAction(engine, { type: 'PENG', playerId: 1, tile: TILE.B1 });
    stepAction(engine, { type: 'DISCARD', playerId: 1, tile: TILE.NORTH });

    expect(engine.getState().feedMatrix[0][1]).toBe(3);

    // Now P2 discards W7 (dealing into P1!). Note P1 has 0 flowers & not menqing,
    // wait: P1 needs >= minDianPaoFlowers (2). Let's check: P1's hand is PingHu with 0 flowers!
    // Wait: let's give P1 a flower or use minDianPaoFlowers: 1? No, better yet:
    // Let P1 have 1 flower tile (SUMMER) or win with 对对胡!
    // Wait: let's check if P1 can HU on W7 right now with default minDianPaoFlowers=2:
    // P1 has 3 PENGs + [W5, W6, W7] + [ZHONG, ZHONG] -> PingHu, 0 flowers -> rawTotal=1 < 2!
    // That's actually a great catch! Let's re-run with P1 having 1 flower tile (SUMMER) so rawTotal=2!
    expect(engine.getLegalActions(1)).toEqual([]); // Not yet P1's turn
    stepAction(engine, { type: 'DISCARD', playerId: 2, tile: TILE.W7 });
    // Because P1 has rawTotal=1 < minDianPaoFlowers=2, P1 was NOT offered HU!
    expect(engine.isFinished()).toBe(false);

    // Now test with P1 having 1 flower tile (SUMMER) -> rawTotal = 2 -> HU offered and P0 pays 3x!
    const wallWithFlower = buildWall({
      p0: [
        TILE.W1, TILE.T1, TILE.B1,
        TILE.W8, TILE.W9, TILE.T8, TILE.T9, TILE.B8, TILE.B9,
        TILE.SOUTH, TILE.WEST, TILE.NORTH, TILE.FA,
      ],
      p1: [
        TILE.SUMMER, // 1 flower -> replaced from tail with EAST
        TILE.W1, TILE.W1,
        TILE.T1, TILE.T1,
        TILE.B1, TILE.B1,
        TILE.W5, TILE.W6,
        TILE.ZHONG, TILE.ZHONG,
        TILE.SOUTH, TILE.NORTH,
      ],
      p2: [
        TILE.W7, TILE.W8, TILE.W9, TILE.T2, TILE.T4, TILE.T6,
        TILE.B2, TILE.B4, TILE.B6, TILE.EAST, TILE.SOUTH, TILE.WEST, TILE.NORTH,
      ],
      p3: [
        TILE.W2, TILE.W3, TILE.W8, TILE.T2, TILE.T4, TILE.T6,
        TILE.B2, TILE.B4, TILE.B6, TILE.EAST, TILE.WEST, TILE.NORTH, TILE.FA,
      ],
      dealerExtra: TILE.B9,
      headDraws: [TILE.FA, TILE.FA, TILE.WEST, TILE.FA, TILE.FA, TILE.WEST, TILE.FA],
      tailDrawsInPopOrder: [TILE.EAST],
    });

    // Default behavior (chengBaoThreshold: 0): feeding 3 melds does NOT trigger 承包; P2 (discarder) pays normally
    const engineDefault = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: [...wallWithFlower],
    });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 0, tile: TILE.W1 });
    stepAction(engineDefault, { type: 'PENG', playerId: 1, tile: TILE.W1 });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 1, tile: TILE.EAST });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 2, tile: TILE.FA });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 3, tile: TILE.FA });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 0, tile: TILE.T1 });
    stepAction(engineDefault, { type: 'PENG', playerId: 1, tile: TILE.T1 });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 1, tile: TILE.SOUTH });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 2, tile: TILE.FA });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 3, tile: TILE.FA });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 0, tile: TILE.B1 });
    stepAction(engineDefault, { type: 'PENG', playerId: 1, tile: TILE.B1 });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 1, tile: TILE.NORTH });
    stepAction(engineDefault, { type: 'DISCARD', playerId: 2, tile: TILE.W7 });
    stepAction(engineDefault, { type: 'HU', playerId: 1, tile: TILE.W7, winType: 'DIAN_PAO' });
    const resDefault = engineDefault.getResult()!;
    expect(resDefault.winners[0]!.chengBaoPayer).toBeNull();
    expect(resDefault.scoreDeltas).toEqual([0, 2, -2, 0]);

    // Optional legacy 承包 mode (chengBaoThreshold: 3)
    const engine2 = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      chengBaoThreshold: 3,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: wallWithFlower,
    });

    stepAction(engine2, { type: 'DISCARD', playerId: 0, tile: TILE.W1 });
    stepAction(engine2, { type: 'PENG', playerId: 1, tile: TILE.W1 });
    stepAction(engine2, { type: 'DISCARD', playerId: 1, tile: TILE.EAST });
    stepAction(engine2, { type: 'DISCARD', playerId: 2, tile: TILE.FA });
    stepAction(engine2, { type: 'DISCARD', playerId: 3, tile: TILE.FA });

    stepAction(engine2, { type: 'DISCARD', playerId: 0, tile: TILE.T1 });
    stepAction(engine2, { type: 'PENG', playerId: 1, tile: TILE.T1 });
    stepAction(engine2, { type: 'DISCARD', playerId: 1, tile: TILE.SOUTH });
    stepAction(engine2, { type: 'DISCARD', playerId: 2, tile: TILE.FA });
    stepAction(engine2, { type: 'DISCARD', playerId: 3, tile: TILE.FA });

    stepAction(engine2, { type: 'DISCARD', playerId: 0, tile: TILE.B1 });
    stepAction(engine2, { type: 'PENG', playerId: 1, tile: TILE.B1 });
    stepAction(engine2, { type: 'DISCARD', playerId: 1, tile: TILE.NORTH });

    expect(engine2.getState().feedMatrix[0][1]).toBe(3);

    // P2 discards W7 -> P1 wins by DIAN_PAO from P2, but P0 triggered 承包 so P0 pays ALL 3 shares!
    stepAction(engine2, { type: 'DISCARD', playerId: 2, tile: TILE.W7 });
    stepAction(engine2, { type: 'HU', playerId: 1, tile: TILE.W7, winType: 'DIAN_PAO' });

    const res = engine2.getResult()!;
    expect(res.isDraw).toBe(false);
    expect(res.winners).toHaveLength(1);
    const win = res.winners[0]!;
    expect(win.winnerId).toBe(1);
    expect(win.fromPlayer).toBe(2);
    expect(win.chengBaoPayer).toBe(0);
    // Score = 底花(1) + 花牌(1) = 2 flowers -> 承包赔付 3 * 2 = 6
    expect(win.score.cappedTotal).toBe(2);
    expect(res.scoreDeltas).toEqual([-6, 6, 0, 0]);
  });

  it('handles 抢杠胡 (Robbing the Kong) with kong player paying all 3 shares (包赔三家)', () => {
    const wall = buildWall({
      // Player 0 has 2xW5, will PENG W5 from P1, then later draw 4th W5 and declare BU_GANG(W5)
      p0: [
        TILE.W5, TILE.W5,
        TILE.W1, TILE.W2, TILE.W3, TILE.T1, TILE.T2, TILE.T3,
        TILE.B1, TILE.B2, TILE.EAST, TILE.SOUTH, TILE.WEST,
      ],
      // Player 1 discards W5 for P0 to PENG
      p1: [
        TILE.W5,
        TILE.W8, TILE.W9, TILE.T7, TILE.T8, TILE.T9,
        TILE.B7, TILE.B8, TILE.B9, TILE.NORTH, TILE.FA, TILE.FA, TILE.SOUTH,
      ],
      // Player 2 is menqing tenpai waiting on W5 (W3-W4 + W5)!
      p2: [
        TILE.W3, TILE.W4,
        TILE.T2, TILE.T3, TILE.T4,
        TILE.B4, TILE.B5, TILE.B6,
        TILE.W7, TILE.W8, TILE.W9,
        TILE.ZHONG, TILE.ZHONG,
      ],
      p3: [
        TILE.W1, TILE.W9, TILE.T1, TILE.T9, TILE.B1, TILE.B9,
        TILE.EAST, TILE.SOUTH, TILE.WEST, TILE.NORTH, TILE.FA, TILE.FA, TILE.WEST,
      ],
      dealerExtra: TILE.EAST,
      // P1 draws B8 -> discards W5 (P0 PENGs, P2 PASSes on W5? Wait: P2 would be offered HU on P1's W5!)
      // Let's make P2 NOT wait on W5 until P2's own turn (P2 draws W4 and discards T9 to become tenpai on W5)!
      headDraws: [TILE.B8, TILE.W4, TILE.NORTH, TILE.W5],
    });

    // Adjust P2 initial hand so P2 is 1 tile away from waiting on W5 until P2 draws W4:
    wall[26] = TILE.W3;
    wall[27] = TILE.T9; // P2 will discard T9 after drawing W4!

    const engine = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: wall,
    });

    // P0 discards EAST -> P1 draws B8, discards W5 -> P0 PENGs W5, discards EAST
    stepAction(engine, { type: 'DISCARD', playerId: 0, tile: TILE.EAST });
    stepAction(engine, { type: 'DISCARD', playerId: 1, tile: TILE.W5 });
    stepAction(engine, { type: 'PENG', playerId: 0, tile: TILE.W5 });
    stepAction(engine, { type: 'DISCARD', playerId: 0, tile: TILE.EAST });

    // Wait: after P0 PENGs and discards EAST, next player is P1!
    // Let's check currentPlayer and play 1 quick cycle until P0 draws W5:
    // Actually let's set headDraws cleanly:
    // After P0 discards EAST -> P1 draws headDraws[0]=B8 -> discards B8
    // -> P2 draws headDraws[1]=W4 -> discards T9 (now P2 is menqing tenpai on W5!)
    // -> P3 draws headDraws[2]=NORTH -> discards NORTH
    // -> P0 draws headDraws[3]=W5 -> declares BU_GANG(W5)!
    // Let's make sure P1 drew before discarding W5 in step 1, so we need 5 headDraws total.
    const wall2 = buildWall({
      p0: [
        TILE.W5, TILE.W5,
        TILE.W1, TILE.W2, TILE.W3, TILE.T1, TILE.T2, TILE.T3,
        TILE.B1, TILE.B2, TILE.EAST, TILE.SOUTH, TILE.WEST,
      ],
      p1: [
        TILE.W5,
        TILE.W8, TILE.W9, TILE.T7, TILE.T8, TILE.T9,
        TILE.B7, TILE.B8, TILE.B9, TILE.NORTH, TILE.FA, TILE.FA, TILE.SOUTH,
      ],
      p2: [
        TILE.W3, TILE.T9,
        TILE.T2, TILE.T3, TILE.T4,
        TILE.B4, TILE.B5, TILE.B6,
        TILE.W7, TILE.W8, TILE.W9,
        TILE.ZHONG, TILE.ZHONG,
      ],
      p3: [
        TILE.W1, TILE.W9, TILE.T1, TILE.T9, TILE.B1, TILE.B9,
        TILE.EAST, TILE.SOUTH, TILE.WEST, TILE.NORTH, TILE.FA, TILE.FA, TILE.WEST,
      ],
      dealerExtra: TILE.EAST,
      headDraws: [TILE.B8, TILE.B8, TILE.W4, TILE.NORTH, TILE.W5],
    });

    const eng = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: wall2,
    });

    // P0 discards EAST -> P1 draws B8, discards W5 -> P0 PENGs W5, discards EAST
    stepAction(eng, { type: 'DISCARD', playerId: 0, tile: TILE.EAST });
    stepAction(eng, { type: 'DISCARD', playerId: 1, tile: TILE.W5 });
    stepAction(eng, { type: 'PENG', playerId: 0, tile: TILE.W5 });
    stepAction(eng, { type: 'DISCARD', playerId: 0, tile: TILE.EAST });

    // P1 draws B8, discards B8
    stepAction(eng, { type: 'DISCARD', playerId: 1, tile: TILE.B8 });
    // P2 draws W4, discards T9 -> now P2 waits on W5 (menqing)
    stepAction(eng, { type: 'DISCARD', playerId: 2, tile: TILE.T9 });
    // P3 draws NORTH, discards NORTH
    stepAction(eng, { type: 'DISCARD', playerId: 3, tile: TILE.NORTH });

    // P0 draws W5 -> BU_GANG(W5) is legal!
    const p0Legal = eng.getLegalActions(0);
    expect(p0Legal.some((a) => a.type === 'BU_GANG' && a.tile === TILE.W5)).toBe(true);
    stepAction(eng, { type: 'BU_GANG', playerId: 0, tile: TILE.W5 });

    // P2 gets QIANG_GANG HU!
    const p2Legal = eng.getLegalActions(2);
    expect(p2Legal.some((a) => a.type === 'HU' && a.winType === 'QIANG_GANG')).toBe(true);
    stepAction(eng, { type: 'HU', playerId: 2, tile: TILE.W5, winType: 'QIANG_GANG' });

    const res = eng.getResult()!;
    expect(res.isDraw).toBe(false);
    expect(res.winners).toHaveLength(1);
    const win = res.winners[0]!;
    expect(win.winnerId).toBe(2);
    expect(win.winType).toBe('QIANG_GANG');
    expect(win.isQiangGangBaoPei).toBe(true);
    // Score: 底花(1) + 门清(1) = 2 flowers -> 开杠者(P0)包赔三家 = 3 * 2 = 6
    expect(win.score.cappedTotal).toBe(2);
    expect(res.scoreDeltas).toEqual([-6, 0, 6, 0]);
  });

  it('strictly isolates PlayerObservation and supports full JSON serialization', () => {
    const engine = GameEngine.createGame({ seed: 12345 });
    const state = engine.getState();

    // State round-trips through JSON cleanly
    const serializedState = JSON.stringify(state);
    const restored = GameEngine.fromState(JSON.parse(serializedState));
    expect(restored.getState()).toEqual(state);

    // Observation hides other players' hands and wall tiles
    const obs0 = engine.getObservation(0);
    const obsJson = JSON.stringify(obs0);
    const parsedObs = JSON.parse(obsJson);
    expect(parsedObs).toEqual(obs0);

    expect(obs0.myHand).toHaveLength(14);
    expect(obs0.players[1].handCount).toBe(13);
    expect('hand' in obs0.players[1]).toBe(false);
    expect('wall' in obs0).toBe(false);
    expect('initialWall' in obs0.config).toBe(false);
  });

  it('supports configurable 一炮多响 (multi-hu) vs 截胡 (single-hu priority)', () => {
    const createTwoWinnerWall = () =>
      buildWall({
        // P0 discards W1
        p0: [
          TILE.W1, TILE.W8, TILE.W9, TILE.T1, TILE.T3, TILE.T5,
          TILE.T7, TILE.T9, TILE.B2, TILE.B4, TILE.B6, TILE.EAST, TILE.SOUTH,
        ],
        // P1 menqing tenpai waiting on W1
        p1: [
          TILE.W2, TILE.W3, TILE.W4, TILE.W5, TILE.W6,
          TILE.T2, TILE.T3, TILE.T4, TILE.B5, TILE.B6, TILE.B7,
          TILE.ZHONG, TILE.ZHONG,
        ],
        // P2 menqing tenpai waiting on W1
        p2: [
          TILE.W2, TILE.W3, TILE.W4, TILE.W5, TILE.W6,
          TILE.T2, TILE.T3, TILE.T4, TILE.B5, TILE.B6, TILE.B7,
          TILE.FA, TILE.FA,
        ],
        p3: [
          TILE.W8, TILE.W9, TILE.T8, TILE.T9, TILE.B8, TILE.B9,
          TILE.EAST, TILE.SOUTH, TILE.WEST, TILE.NORTH, TILE.SOUTH, TILE.EAST, TILE.WEST,
        ],
        dealerExtra: TILE.NORTH,
      });

    // 1. allowMultiHu: true -> both P1 and P2 win
    const engMulti = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      allowMultiHu: true,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: createTwoWinnerWall(),
    });
    stepAction(engMulti, { type: 'DISCARD', playerId: 0, tile: TILE.W1 });
    stepAction(engMulti, { type: 'HU', playerId: 1, tile: TILE.W1, winType: 'DIAN_PAO' });
    stepAction(engMulti, { type: 'HU', playerId: 2, tile: TILE.W1, winType: 'DIAN_PAO' });

    const multiRes = engMulti.getResult()!;
    expect(multiRes.winners.map((w) => w.winnerId)).toEqual([1, 2]);
    expect(multiRes.scoreDeltas).toEqual([-4, 2, 2, 0]);

    // 2. allowMultiHu: false -> closest player (P1) wins by 截胡
    const engSingle = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      allowMultiHu: false,
      scoring: { minDianPaoFlowers: 1 },
      initialWall: createTwoWinnerWall(),
    });
    stepAction(engSingle, { type: 'DISCARD', playerId: 0, tile: TILE.W1 });
    stepAction(engSingle, { type: 'HU', playerId: 1, tile: TILE.W1, winType: 'DIAN_PAO' });
    stepAction(engSingle, { type: 'HU', playerId: 2, tile: TILE.W1, winType: 'DIAN_PAO' });

    const singleRes = engSingle.getResult()!;
    expect(singleRes.winners.map((w) => w.winnerId)).toEqual([1]);
    expect(singleRes.scoreDeltas).toEqual([-2, 2, 0, 0]);
  });

  it('supports asynchronous IAgent implementations via runMatch', async () => {
    const asyncAgent = (id: PlayerId): IAgent => ({
      name: `AsyncAgent-${id}`,
      async chooseAction(_obs, legalActions) {
        return Promise.resolve(legalActions[0]!);
      },
    });

    const match = await runMatch(
      [asyncAgent(0), asyncAgent(1), asyncAgent(2), asyncAgent(3)],
      { seed: 777 },
    );

    expect(match.steps).toBeGreaterThan(0);
    const sum = match.result.scoreDeltas.reduce((a, b) => a + b, 0);
    expect(sum).toBe(0);
  });

  it('supports asymmetric ELO luck assist: boosts helpful draws for heavily losing players without penalizing winners', () => {
    // Player 1 holds pairs/connectors needing W4 (completes W2-W3-W4 sequence + makes hand clearer).
    // Wall head has junk NORTH first, and W4 is 3 tiles deeper in the wall!
    const makeWall = () =>
      buildWall({
        p0: [
          TILE.W9, TILE.T1, TILE.T9, TILE.B1, TILE.B9,
          TILE.EAST, TILE.SOUTH, TILE.WEST, TILE.NORTH,
          TILE.W1, TILE.T5, TILE.B5, TILE.FA,
        ],
        p1: [
          TILE.W2, TILE.W3, TILE.W6, TILE.W7, TILE.W8,
          TILE.T2, TILE.T3, TILE.T4, TILE.B5, TILE.B6, TILE.B7,
          TILE.ZHONG, TILE.ZHONG,
        ],
        p2: [
          TILE.W1, TILE.W9, TILE.T1, TILE.T9, TILE.B1, TILE.B9,
          TILE.EAST, TILE.SOUTH, TILE.WEST, TILE.NORTH, TILE.FA, TILE.FA, TILE.WEST,
        ],
        p3: [
          TILE.W1, TILE.W9, TILE.T1, TILE.T9, TILE.B1, TILE.B9,
          TILE.EAST, TILE.SOUTH, TILE.WEST, TILE.NORTH, TILE.FA, TILE.FA, TILE.EAST,
        ],
        dealerExtra: TILE.SOUTH,
        headDraws: [TILE.NORTH, TILE.B9, TILE.B9, TILE.W4],
      });

    // 1. Player with 5 consecutive winless hands -> exponential boost activates and swaps W4 forward
    const engDrought = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      initialWall: makeWall(),
      eloAssist: {
        enabled: true,
        playerScores: [0, 0, 0, 0],
        noWinStreaks: [0, 5, 0, 0],
        streakThreshold: 4,
        baseBoostProb: 1.0,
        maxBoostProb: 1.0,
        lookaheadDepth: 4,
      },
    });
    stepAction(engDrought, { type: 'DISCARD', playerId: 0, tile: TILE.SOUTH });
    expect(engDrought.getState().players[1].hand).toContain(TILE.W4);
    expect(engDrought.getState().lastDrawnTile).toBe(TILE.W4);

    // 2. Below streakThreshold (3 winless hands, score 0) -> 0% modification, draws normal NORTH
    const engBelowThreshold = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      initialWall: makeWall(),
      eloAssist: {
        enabled: true,
        playerScores: [0, 0, 0, 0],
        noWinStreaks: [0, 3, 0, 0],
        streakThreshold: 4,
        baseBoostProb: 1.0,
        maxBoostProb: 1.0,
        lookaheadDepth: 4,
      },
    });
    stepAction(engBelowThreshold, { type: 'DISCARD', playerId: 0, tile: TILE.SOUTH });
    expect(engBelowThreshold.getState().lastDrawnTile).toBe(TILE.NORTH);

    // 3. Winning player (score = +80, streak = 0) -> NEVER penalized or altered; draws normal NORTH
    const engWinning = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      initialWall: makeWall(),
      eloAssist: {
        enabled: true,
        playerScores: [0, +80, 0, 0],
        noWinStreaks: [0, 0, 0, 0],
        streakThreshold: 4,
        baseBoostProb: 1.0,
        maxBoostProb: 1.0,
        lookaheadDepth: 4,
      },
    });
    stepAction(engWinning, { type: 'DISCARD', playerId: 0, tile: TILE.SOUTH });
    expect(engWinning.getState().lastDrawnTile).toBe(TILE.NORTH);

    // 4. Disabled in config -> drought player also draws normal wall head (NORTH)
    const engDisabled = GameEngine.createGame({
      dealerId: 0,
      allowChi: false,
      initialWall: makeWall(),
      eloAssist: {
        enabled: false,
        playerScores: [0, -50, 0, 0],
        noWinStreaks: [0, 8, 0, 0],
        streakThreshold: 4,
        baseBoostProb: 1.0,
        maxBoostProb: 1.0,
        lookaheadDepth: 4,
      },
    });
    stepAction(engDisabled, { type: 'DISCARD', playerId: 0, tile: TILE.SOUTH });
    expect(engDisabled.getState().lastDrawnTile).toBe(TILE.NORTH);
  });
});
