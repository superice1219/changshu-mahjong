import { describe, expect, it } from 'vitest';
import { RandomAgent, RuleBasedAgent, runMatch } from '../src/ai/index.js';
import type { PlayerId } from '../src/core/index.js';

declare const console: { log(...args: unknown[]): void };

describe('500-Game Benchmark: 1 RuleBasedAgent vs 3 RandomAgents', () => {
  it('significantly outperforms RandomAgents with reasonable win turns and low chengbao rate', async () => {
    const TOTAL_GAMES = 500;
    const ruleAgent = new RuleBasedAgent('RuleBasedAgent');

    let ruleWins = 0;
    let randomWins = 0;
    let draws = 0;

    let ruleTotalScore = 0;
    let randomTotalScore = 0;

    let ruleWinTurnSum = 0;
    let ruleDealInCount = 0;
    let ruleChengBaoCount = 0;

    for (let i = 0; i < TOTAL_GAMES; i++) {
      const agents = [
        ruleAgent,
        new RandomAgent(i * 3 + 1001, 'Random1'),
        new RandomAgent(i * 3 + 1002, 'Random2'),
        new RandomAgent(i * 3 + 1003, 'Random3'),
      ] as const;

      const match = await runMatch(agents, {
        seed: 10_000 + i,
        dealerId: (i % 4) as PlayerId,
        allowChi: true,
        allowMultiHu: true,
      });

      const { result, turns } = match;
      ruleTotalScore += result.scoreDeltas[0];
      randomTotalScore +=
        result.scoreDeltas[1] + result.scoreDeltas[2] + result.scoreDeltas[3];

      if (result.isDraw) {
        draws += 1;
      } else {
        const ruleWon = result.winners.some((w) => w.winnerId === 0);
        const randomWon = result.winners.some((w) => w.winnerId !== 0);

        if (ruleWon) {
          ruleWins += 1;
          // Approximate player-round (巡数) = total turns / 4
          ruleWinTurnSum += turns / 4;
        }
        if (randomWon) {
          randomWins += 1;
        }

        for (const w of result.winners) {
          if (w.winnerId !== 0) {
            if (
              (w.winType === 'DIAN_PAO' || w.winType === 'QIANG_GANG') &&
              w.fromPlayer === 0
            ) {
              ruleDealInCount += 1;
            }
            if (w.chengBaoPayer === 0) {
              ruleChengBaoCount += 1;
            }
          }
        }
      }
    }

    const ruleWinRate = (ruleWins / TOTAL_GAMES) * 100;
    const randomWinRatePerSeat = (randomWins / 3 / TOTAL_GAMES) * 100;
    const drawRate = (draws / TOTAL_GAMES) * 100;
    const avgRuleWinRounds = ruleWins > 0 ? ruleWinTurnSum / ruleWins : 0;
    const dealInRate = (ruleDealInCount / TOTAL_GAMES) * 100;
    const chengBaoRate = (ruleChengBaoCount / TOTAL_GAMES) * 100;

    console.log(
      [
        `\n========== 500-Game Benchmark Report (1 RuleBasedAgent vs 3 RandomAgents) ==========`,
        `Total Games:            ${TOTAL_GAMES}`,
        `RuleBasedAgent Wins:    ${ruleWins} (${ruleWinRate.toFixed(1)}%)`,
        `RandomAgent Wins (all): ${randomWins} (avg ${randomWinRatePerSeat.toFixed(1)}% per seat)`,
        `Draws (流局):           ${draws} (${drawRate.toFixed(1)}%)`,
        `Avg Win Rounds (巡数):  ${avgRuleWinRounds.toFixed(2)} 巡`,
        `RuleAI Deal-in (点炮):  ${ruleDealInCount} (${dealInRate.toFixed(2)}%)`,
        `RuleAI ChengBao (承包): ${ruleChengBaoCount} (${chengBaoRate.toFixed(2)}%)`,
        `RuleAI Total Score:     ${ruleTotalScore > 0 ? '+' : ''}${ruleTotalScore} (avg ${(ruleTotalScore / TOTAL_GAMES).toFixed(2)}/game)`,
        `Random Total Score:     ${randomTotalScore} (avg ${(randomTotalScore / 3 / TOTAL_GAMES).toFixed(2)}/seat/game)`,
        `====================================================================================\n`,
      ].join('\n'),
    );

    // Acceptance assertions
    expect(ruleWins).toBeGreaterThan(randomWins);
    expect(ruleWinRate).toBeGreaterThan(45);
    expect(ruleTotalScore).toBeGreaterThan(0);
    expect(avgRuleWinRounds).toBeGreaterThan(3);
    expect(avgRuleWinRounds).toBeLessThan(20);
    expect(chengBaoRate).toBeLessThan(2);
  }, 120_000);
});
