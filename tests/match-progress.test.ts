import { describe, expect, it } from 'vitest';
import type { GameResult, PlayerId } from '../src/core/types.js';
import { MatchProgress } from '../src/web/match-progress.js';

function makeWinResult(winnerId: PlayerId): GameResult {
  return {
    isDraw: false,
    winners: [
      {
        winnerId,
        winType: 'ZIMO',
        winningTile: 0,
        fromPlayer: winnerId,
        score: {
          items: [],
          thresholdFlowers: 3,
          rawTotal: 4,
          cappedTotal: 4,
          isMenQing: true,
          patterns: ['PING_HU'],
        },
        chengBaoPayer: null,
        isQiangGangBaoPei: false,
        payments: [0, 0, 0, 0],
      },
    ],
    scoreDeltas: [0, 0, 0, 0],
  };
}

const DRAW_RESULT: GameResult = {
  isDraw: true,
  winners: [],
  scoreDeltas: [0, 0, 0, 0],
};

describe('MatchProgress (Random Dealer, 连庄, 逆时针下庄, 1将=4圈)', () => {
  it('picks random initial dealer in 0..3', () => {
    expect(MatchProgress.pickRandomDealer(() => 0.0)).toBe(0);
    expect(MatchProgress.pickRandomDealer(() => 0.26)).toBe(1);
    expect(MatchProgress.pickRandomDealer(() => 0.51)).toBe(2);
    expect(MatchProgress.pickRandomDealer(() => 0.99)).toBe(3);
  });

  it('keeps dealer on dealer win (连庄) without advancing 圈, and passes counter-clockwise to right-hand player on non-dealer win', () => {
    const mp = new MatchProgress(1, 0); // 1 将 = 4 圈 = 16 次非连庄轮庄，起始庄家 = 0 (我)

    // Hand 1: Dealer (0) wins -> 连庄! dealer stays 0, passes still 0
    mp.startNextHand();
    const r1 = mp.recordHandResult(makeWinResult(0));
    expect(r1.dealerStayed).toBe(true);
    expect(r1.nextDealerId).toBe(0);
    expect(mp.getSnapshot().lianZhuangCount).toBe(1);
    expect(mp.getSnapshot().dealerPassesCompleted).toBe(0);
    expect(mp.getSnapshot().roundWind).toBe(0); // 东风圈

    // Hand 2: Draw -> 连庄! dealer stays 0, passes still 0
    mp.startNextHand();
    const r2 = mp.recordHandResult(DRAW_RESULT);
    expect(r2.dealerStayed).toBe(true);
    expect(r2.nextDealerId).toBe(0);
    expect(mp.getSnapshot().lianZhuangCount).toBe(2);
    expect(mp.getSnapshot().dealerPassesCompleted).toBe(0);

    // Hand 3: Player 2 (non-dealer) wins -> counter-clockwise to right-hand seat (1)!
    mp.startNextHand();
    const r3 = mp.recordHandResult(makeWinResult(2));
    expect(r3.dealerStayed).toBe(false);
    expect(r3.previousDealerId).toBe(0);
    expect(r3.nextDealerId).toBe(1);
    expect(mp.getSnapshot().lianZhuangCount).toBe(0);
    expect(mp.getSnapshot().dealerPassesCompleted).toBe(1);
    expect(mp.getSnapshot().dealerInRound).toBe(2);
  });

  it('completes 1 将 after exactly 4 圈 (16 non-continuation dealer turns; each seat is dealer at least 4 times)', () => {
    const mp = new MatchProgress(1, 2); // Start randomly at seat 2
    const dealerCounts = [0, 0, 0, 0];

    for (let pass = 0; pass < 16; pass++) {
      const snap = mp.startNextHand();
      expect(snap.isMatchFinished).toBe(false);
      expect(snap.roundWind).toBe(Math.floor(pass / 4)); // 东(0), 南(1), 西(2), 北(3)
      dealerCounts[snap.currentDealerId]! += 1;

      // Also test a dealer win (连庄) on pass 5 to verify it doesn't shorten the 16 passes
      if (pass === 5) {
        const stay = mp.recordHandResult(makeWinResult(snap.currentDealerId));
        expect(stay.dealerStayed).toBe(true);
        expect(stay.matchFinished).toBe(false);
        mp.startNextHand();
      }

      const nonDealer = ((snap.currentDealerId + 1) % 4) as PlayerId;
      const out = mp.recordHandResult(makeWinResult(nonDealer));
      expect(out.dealerStayed).toBe(false);
      expect(out.nextDealerId).toBe(nonDealer);
      expect(out.matchFinished).toBe(pass === 15);
    }

    // Every seat was dealer exactly 4 times (plus any 连庄)
    expect(dealerCounts).toEqual([4, 4, 4, 4]);
    expect(mp.isMatchFinished()).toBe(true);
  });
});
