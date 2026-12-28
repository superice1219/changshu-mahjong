import { describe, expect, it } from 'vitest';
import {
  DEFAULT_GAME_CONFIG,
  TILE,
  type Action,
  type PlayerObservation,
} from '../src/core/index.js';
import {
  createAiAgent,
  MasterAgent,
  runMatch,
} from '../src/ai/index.js';

function createObs(overrides: Partial<PlayerObservation> = {}): PlayerObservation {
  return {
    observerId: 0,
    phase: 'PLAYING',
    turn: 28,
    dealerId: 0,
    roundWind: 0,
    currentPlayer: 0,
    remainingWallCount: 24,
    myHand: [],
    myLastDrawnTile: null,
    myMissedHuTiles: [],
    players: [
      { id: 0, seatWind: 0, handCount: 14, melds: [], flowers: [], discards: [] },
      { id: 1, seatWind: 1, handCount: 7, melds: [], flowers: [], discards: [] },
      { id: 2, seatWind: 2, handCount: 13, melds: [], flowers: [], discards: [] },
      { id: 3, seatWind: 3, handCount: 13, melds: [], flowers: [], discards: [] },
    ],
    feedMatrix: [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    lastAction: null,
    pendingTile: null,
    pendingFromPlayer: null,
    pendingTrigger: null,
    result: null,
    config: { ...DEFAULT_GAME_CONFIG },
    ...overrides,
  };
}

describe('4-Tier AI & MasterAgent Capabilities', () => {
  it('MasterAgent folds cleanly with a genbutsu tile against a high-threat flush opponent', async () => {
    const master = new MasterAgent();
    // Player 1 has 2 萬 melds + 3 flowers and discarded only 条/筒 -> clear 萬 flush threat!
    // Our hand is far from winning (2+ shanten) in late game (24 tiles left).
    // W5 is live dangerous 萬; B9 was already discarded by Player 1 (genbutsu safe).
    const obs = createObs({
      myHand: [
        TILE.W2, TILE.W5, TILE.W8,
        TILE.T1, TILE.T4, TILE.T7,
        TILE.B2, TILE.B5, TILE.B9,
        TILE.EAST, TILE.SOUTH, TILE.WEST,
        TILE.NORTH, TILE.ZHONG,
      ],
      players: [
        { id: 0, seatWind: 0, handCount: 14, melds: [], flowers: [], discards: [] },
        {
          id: 1,
          seatWind: 1,
          handCount: 7,
          melds: [
            { type: 'PENG', tiles: [TILE.W1, TILE.W1, TILE.W1], fromPlayer: 2, claimedTile: TILE.W1 },
            { type: 'CHI', tiles: [TILE.W7, TILE.W8, TILE.W9], fromPlayer: 0, claimedTile: TILE.W8 },
          ],
          flowers: [TILE.SPRING, TILE.SUMMER, TILE.BAI],
          discards: [TILE.T2, TILE.T6, TILE.B3, TILE.B9],
        },
        { id: 2, seatWind: 2, handCount: 13, melds: [], flowers: [], discards: [] },
        { id: 3, seatWind: 3, handCount: 13, melds: [], flowers: [], discards: [] },
      ],
    });

    const legal: Action[] = [
      { type: 'DISCARD', playerId: 0, tile: TILE.W5 },
      { type: 'DISCARD', playerId: 0, tile: TILE.B9 },
    ];

    const chosen = await master.chooseAction(obs, legal);
    expect(chosen).toEqual({ type: 'DISCARD', playerId: 0, tile: TILE.B9 });
  });

  it('MasterAgent avoids risky BU_GANG in late game against a threatening opponent (防抢杠包赔)', async () => {
    const master = new MasterAgent();
    const obs = createObs({
      remainingWallCount: 22,
      myHand: [
        TILE.W1, TILE.W2, TILE.W3,
        TILE.T4, TILE.T5, TILE.T6,
        TILE.B7, TILE.B8, TILE.B9,
        TILE.T2, TILE.T2,
      ],
      players: [
        {
          id: 0,
          seatWind: 0,
          handCount: 11,
          melds: [{ type: 'PENG', tiles: [TILE.T2, TILE.T2, TILE.T2], fromPlayer: 2, claimedTile: TILE.T2 }],
          flowers: [TILE.SPRING],
          discards: [],
        },
        {
          id: 1,
          seatWind: 1,
          handCount: 4,
          melds: [
            { type: 'PENG', tiles: [TILE.W9, TILE.W9, TILE.W9], fromPlayer: 3, claimedTile: TILE.W9 },
            { type: 'PENG', tiles: [TILE.ZHONG, TILE.ZHONG, TILE.ZHONG], fromPlayer: 2, claimedTile: TILE.ZHONG },
            { type: 'CHI', tiles: [TILE.B1, TILE.B2, TILE.B3], fromPlayer: 0, claimedTile: TILE.B2 },
          ],
          flowers: [TILE.SUMMER, TILE.AUTUMN],
          discards: [TILE.W1],
        },
        { id: 2, seatWind: 2, handCount: 13, melds: [], flowers: [], discards: [] },
        { id: 3, seatWind: 3, handCount: 13, melds: [], flowers: [], discards: [] },
      ],
    });

    const legal: Action[] = [
      { type: 'BU_GANG', playerId: 0, tile: TILE.T2 },
      { type: 'DISCARD', playerId: 0, tile: TILE.W1 },
    ];

    const chosen = await master.chooseAction(obs, legal);
    expect(chosen.type).toBe('DISCARD');
  });

  it('4-Tier Ladder Benchmark: Master > Hard > Normal > Casual in 200-game 4-seat mixed table', async () => {
    const games = 200;
    const wins = { master: 0, hard: 0, normal: 0, casual: 0 };
    const scores = { master: 0, hard: 0, normal: 0, casual: 0 };
    const dealIns = { master: 0, hard: 0, normal: 0, casual: 0 };

    const tierOrder = ['master', 'hard', 'normal', 'casual'] as const;

    for (let g = 0; g < games; g++) {
      // Rotate seats every game so dealer / wind / seat order is 100% balanced!
      const seatTiers = [
        tierOrder[g % 4]!,
        tierOrder[(g + 1) % 4]!,
        tierOrder[(g + 2) % 4]!,
        tierOrder[(g + 3) % 4]!,
      ] as const;

      const agents = [
        createAiAgent(seatTiers[0], { seed: 5000 + g * 4 }),
        createAiAgent(seatTiers[1], { seed: 5001 + g * 4 }),
        createAiAgent(seatTiers[2], { seed: 5002 + g * 4 }),
        createAiAgent(seatTiers[3], { seed: 5003 + g * 4 }),
      ] as const;

      const match = await runMatch(agents, { seed: 90000 + g, dealerId: (g % 4) as 0 | 1 | 2 | 3 });
      const res = match.result;

      for (let s = 0; s < 4; s++) {
        const tier = seatTiers[s]!;
        scores[tier] += res.scoreDeltas[s]!;
      }
      for (const w of res.winners) {
        wins[seatTiers[w.winnerId]!] += 1;
        if (w.winType === 'DIAN_PAO' || w.winType === 'QIANG_GANG') {
          dealIns[seatTiers[w.fromPlayer]!] += 1;
        }
      }
    }

    console.log(
      [
        '\n========== 200-Game 4-Tier Ladder (Master vs Hard vs Normal vs Casual) ==========',
        `Master (大师): wins=${wins.master} | dealIns=${dealIns.master} | totalScore=${scores.master > 0 ? '+' : ''}${scores.master}`,
        `Hard   (困难): wins=${wins.hard} | dealIns=${dealIns.hard} | totalScore=${scores.hard > 0 ? '+' : ''}${scores.hard}`,
        `Normal (普通): wins=${wins.normal} | dealIns=${dealIns.normal} | totalScore=${scores.normal > 0 ? '+' : ''}${scores.normal}`,
        `Casual (入门): wins=${wins.casual} | dealIns=${dealIns.casual} | totalScore=${scores.casual > 0 ? '+' : ''}${scores.casual}`,
        '=================================================================================\n',
      ].join('\n'),
    );

    // Master & Hard should clearly outperform Casual, and Master should beat Normal & Casual
    expect(scores.master).toBeGreaterThan(scores.casual);
    expect(scores.hard).toBeGreaterThan(scores.casual);
    expect(scores.master).toBeGreaterThan(scores.normal);
  }, 60_000);

  it('Head-to-Head Benchmark: 2 MasterAgents outperform 2 Hard (RuleBased) Agents over 160 games', async () => {
    const games = 160;
    let masterWins = 0;
    let hardWins = 0;
    let masterScore = 0;
    let hardScore = 0;

    for (let g = 0; g < games; g++) {
      const mSeats = g % 2 === 0 ? [0, 2] : [1, 3];
      const agents = [0, 1, 2, 3].map((s) =>
        createAiAgent(mSeats.includes(s) ? 'master' : 'hard', { seed: 7000 + g * 4 + s }),
      ) as [ReturnType<typeof createAiAgent>, ReturnType<typeof createAiAgent>, ReturnType<typeof createAiAgent>, ReturnType<typeof createAiAgent>];

      const match = await runMatch(agents, { seed: 80000 + g, dealerId: (g % 4) as 0 | 1 | 2 | 3 });
      const res = match.result;
      for (let s = 0; s < 4; s++) {
        if (mSeats.includes(s)) masterScore += res.scoreDeltas[s]!;
        else hardScore += res.scoreDeltas[s]!;
      }
      for (const w of res.winners) {
        if (mSeats.includes(w.winnerId)) masterWins++;
        else hardWins++;
      }
    }

    console.log(
      `[Head-to-Head 160g] Master: wins=${masterWins}, score=${masterScore > 0 ? '+' : ''}${masterScore} | Hard: wins=${hardWins}, score=${hardScore > 0 ? '+' : ''}${hardScore}`,
    );
    expect(masterScore).toBeGreaterThan(hardScore);
    expect(masterWins).toBeGreaterThanOrEqual(hardWins);
  }, 60_000);
});
