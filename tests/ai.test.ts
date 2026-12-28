import { describe, expect, it } from 'vitest';
import {
  DEFAULT_GAME_CONFIG,
  TILE,
  type Action,
  type PlayerObservation,
} from '../src/core/index.js';
import {
  calculateShanten,
  GameLogger,
  RandomAgent,
  RuleBasedAgent,
  runMatch,
} from '../src/ai/index.js';

function createMockObservation(overrides: Partial<PlayerObservation> = {}): PlayerObservation {
  return {
    observerId: 0,
    phase: 'PLAYING',
    turn: 10,
    dealerId: 0,
    roundWind: 0,
    currentPlayer: 0,
    remainingWallCount: 50,
    myHand: [],
    myLastDrawnTile: null,
    myMissedHuTiles: [],
    players: [
      { id: 0, seatWind: 0, handCount: 14, melds: [], flowers: [], discards: [] },
      { id: 1, seatWind: 1, handCount: 13, melds: [], flowers: [], discards: [] },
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

describe('Shanten Calculator', () => {
  it('computes accurate standard and seven-pairs shanten', () => {
    // Winning standard hand (-1)
    const winHand = [
      TILE.W1, TILE.W2, TILE.W3,
      TILE.T4, TILE.T5, TILE.T6,
      TILE.B7, TILE.B8, TILE.B9,
      TILE.EAST, TILE.EAST, TILE.EAST,
      TILE.ZHONG, TILE.ZHONG,
    ];
    expect(calculateShanten(winHand, 0).standardShanten).toBe(-1);

    // Tenpai standard hand (0)
    const tenpaiHand = winHand.slice(0, 13);
    expect(calculateShanten(tenpaiHand, 0).standardShanten).toBe(0);

    // 1-shanten standard hand (1)
    const oneShanten = [
      TILE.W1, TILE.W2, TILE.W3,
      TILE.T4, TILE.T5, TILE.T6,
      TILE.B7, TILE.B8,
      TILE.EAST, TILE.EAST,
      TILE.ZHONG, TILE.ZHONG,
      TILE.W9,
    ];
    expect(calculateShanten(oneShanten, 0).standardShanten).toBe(1);

    // Seven pairs winning (-1) and tenpai (0) only when allowSevenPairs=true; Infinity by default
    const sevenPairsWin = [
      TILE.W1, TILE.W1, TILE.W3, TILE.W3,
      TILE.T2, TILE.T2, TILE.T8, TILE.T8,
      TILE.B5, TILE.B5, TILE.EAST, TILE.EAST,
      TILE.FA, TILE.FA,
    ];
    expect(calculateShanten(sevenPairsWin, 0).sevenPairsShanten).toBe(Infinity);
    expect(calculateShanten(sevenPairsWin, 0, true).sevenPairsShanten).toBe(-1);
    expect(calculateShanten(sevenPairsWin.slice(0, 13), 0, true).sevenPairsShanten).toBe(0);

    // Exposed melds: 3 melds down + 4 concealed tiles (1 set + 1 tile) -> tenpai (0)
    const threeMeldsTenpai = [TILE.W1, TILE.W2, TILE.W3, TILE.ZHONG];
    expect(calculateShanten(threeMeldsTenpai, 3).standardShanten).toBe(0);
    expect(calculateShanten(threeMeldsTenpai, 3).sevenPairsShanten).toBe(Infinity);
  });
});

describe('RuleBasedAgent Strategic Decisions', () => {
  it('avoids feeding a 3rd meld (防承包) even at the cost of breaking own pair', () => {
    const agent = new RuleBasedAgent();

    // Player 0 has already fed Player 1 (next player) TWO melds!
    // Hand: W1-W2-W3, T2-T3-T4, B4-B5-B6, ZHONG-ZHONG (pair), T7-T8 (taatsu), W5 (isolated live middle tile)
    // Normally discarding W5 keeps tenpai/1-shanten, whereas discarding ZHONG breaks the pair.
    // However, 2 ZHONGs are already in discards (+2 in hand = 4 visible, 0 unseen!), so ZHONG is 100% safe,
    // while W5 is completely live and can be CHI'd or PENG'd by Player 1 (triggering 承包!).
    const hand = [
      TILE.W1, TILE.W2, TILE.W3,
      TILE.T2, TILE.T3, TILE.T4,
      TILE.B4, TILE.B5, TILE.B6,
      TILE.T7, TILE.T8,
      TILE.ZHONG, TILE.ZHONG,
      TILE.W5,
    ];

    const obs = createMockObservation({
      observerId: 0,
      myHand: hand,
      config: { ...DEFAULT_GAME_CONFIG, chengBaoThreshold: 3 },
      feedMatrix: [
        [0, 2, 0, 0], // Already fed Player 1 twice!
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      players: [
        { id: 0, seatWind: 0, handCount: 14, melds: [], flowers: [TILE.SPRING], discards: [] },
        { id: 1, seatWind: 1, handCount: 7, melds: [], flowers: [], discards: [TILE.ZHONG, TILE.ZHONG] },
        { id: 2, seatWind: 2, handCount: 13, melds: [], flowers: [], discards: [] },
        { id: 3, seatWind: 3, handCount: 13, melds: [], flowers: [], discards: [] },
      ],
    });

    const legalActions: Action[] = [
      { type: 'DISCARD', playerId: 0, tile: TILE.W5 },
      { type: 'DISCARD', playerId: 0, tile: TILE.ZHONG },
    ];

    const chosen = agent.chooseAction(obs, legalActions);
    expect(chosen).toEqual({ type: 'DISCARD', playerId: 0, tile: TILE.ZHONG });
  });

  it('refuses a non-honor CHI that would break MenQing with 0 flowers (起胡门槛意识)', () => {
    const agent = new RuleBasedAgent();
    const hand = [
      TILE.W2, TILE.W3,
      TILE.T2, TILE.T3, TILE.T4,
      TILE.B5, TILE.B6, TILE.B7,
      TILE.W7, TILE.W8,
      TILE.T9, TILE.T9,
      TILE.B1,
    ];

    const obs = createMockObservation({
      observerId: 0,
      phase: 'WAITING_RESPONSE',
      myHand: hand,
      pendingTile: TILE.W1,
      pendingFromPlayer: 3,
      pendingTrigger: 'DISCARD',
    });

    const legalActions: Action[] = [
      { type: 'CHI', playerId: 0, tile: TILE.W1, meldTiles: [TILE.W1, TILE.W2, TILE.W3] },
      { type: 'PASS', playerId: 0 },
    ];

    const chosen = agent.chooseAction(obs, legalActions);
    expect(chosen.type).toBe('PASS');
  });
});

describe('GameLogger JSONL Pipeline', () => {
  it('records (observation, action, final_score) per step and exports valid JSONL', async () => {
    const logger = new GameLogger({ recordPlayers: [0] });
    const agents = [
      new RuleBasedAgent('RuleAI'),
      new RandomAgent(101, 'R1'),
      new RandomAgent(102, 'R2'),
      new RandomAgent(103, 'R3'),
    ] as const;

    const match = await runMatch(agents, { seed: 42 }, { logger, gameId: 'test-game-42' });
    const jsonl = logger.toJsonl();
    const lines = jsonl.split('\n').filter((l) => l.length > 0);

    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      const parsed = JSON.parse(line);
      expect(parsed.gameId).toBe('test-game-42');
      expect(parsed.playerId).toBe(0);
      expect(parsed.observation.observerId).toBe(0);
      expect(parsed.action.playerId).toBe(0);
      expect(parsed.final_score).toBe(match.result.scoreDeltas[0]);
      expect(parsed.isDraw).toBe(match.result.isDraw);
    }
  });
});
