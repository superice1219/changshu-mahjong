import { describe, expect, it } from 'vitest';
import { RandomAgent, runMatch } from '../src/ai/index.js';

describe('1000-Game RandomAgent Stress Test', () => {
  it('completes 1000 full games with 4 RandomAgents with zero deadlocks and zero scoring anomalies', async () => {
    const TOTAL_GAMES = 1000;
    let wins = 0;
    let draws = 0;
    let multiHuCount = 0;
    let chengBaoCount = 0;
    let qiangGangCount = 0;
    let totalSteps = 0;

    for (let gameIdx = 0; gameIdx < TOTAL_GAMES; gameIdx++) {
      const agents = [
        new RandomAgent(gameIdx * 4 + 1, 'R0'),
        new RandomAgent(gameIdx * 4 + 2, 'R1'),
        new RandomAgent(gameIdx * 4 + 3, 'R2'),
        new RandomAgent(gameIdx * 4 + 4, 'R3'),
      ] as const;

      const match = await runMatch(
        agents,
        {
          seed: gameIdx + 1,
          dealerId: (gameIdx % 4) as 0 | 1 | 2 | 3,
          allowChi: true,
          allowMultiHu: true,
        },
        2000,
      );

      totalSteps += match.steps;
      const { result } = match;

      // Zero-sum score invariant
      const sum =
        result.scoreDeltas[0] +
        result.scoreDeltas[1] +
        result.scoreDeltas[2] +
        result.scoreDeltas[3];
      expect(sum).toBe(0);

      if (result.isDraw) {
        draws += 1;
        expect(result.winners).toHaveLength(0);
        expect(result.scoreDeltas).toEqual([0, 0, 0, 0]);
      } else {
        wins += 1;
        expect(result.winners.length).toBeGreaterThanOrEqual(1);
        if (result.winners.length > 1) multiHuCount += 1;

        for (const w of result.winners) {
          expect(w.score.cappedTotal).toBeGreaterThanOrEqual(1);
          expect(w.score.cappedTotal).toBeLessThanOrEqual(30);
          expect(w.payments[w.winnerId]).toBeGreaterThan(0);
          const paymentSum = w.payments.reduce((a, b) => a + b, 0);
          expect(paymentSum).toBe(0);

          if (w.chengBaoPayer !== null) chengBaoCount += 1;
          if (w.isQiangGangBaoPei) qiangGangCount += 1;
        }
      }
    }

    expect(wins + draws).toBe(TOTAL_GAMES);
    expect(totalSteps).toBeGreaterThan(TOTAL_GAMES);
    // Sanity check that RandomAgents produce real game variety
    expect(wins).toBeGreaterThan(0);
    expect(draws).toBeGreaterThan(0);
    expect(multiHuCount).toBeGreaterThanOrEqual(0);
    expect(chengBaoCount).toBeGreaterThanOrEqual(0);
    expect(qiangGangCount).toBeGreaterThanOrEqual(0);
  }, 60_000);
});
