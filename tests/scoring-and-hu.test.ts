import { describe, expect, it } from 'vitest';
import {
  canWin,
  createStandardDeck,
  DEFAULT_SCORING_CONFIG,
  evaluateWinningHand,
  getWaitingTiles,
  isFlowerTile,
  meetsWinThreshold,
  TILE,
  TOTAL_DECK_SIZE,
  type Meld,
} from '../src/core/index.js';

describe('Deck & Hu Detection', () => {
  it('creates a standard 144-tile Changshu Mahjong deck with exact counts', () => {
    const deck = createStandardDeck();
    expect(deck).toHaveLength(TOTAL_DECK_SIZE);

    const counts = new Map<number, number>();
    for (const t of deck) {
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }

    // 33 playable kinds x 4 = 132
    for (let k = 0; k < 33; k++) {
      expect(isFlowerTile(k)).toBe(false);
      expect(counts.get(k)).toBe(4);
    }
    // 白板 (33) is a flower tile in Changshu Mahjong (4 copies)
    expect(isFlowerTile(TILE.BAI)).toBe(true);
    expect(counts.get(TILE.BAI)).toBe(4);
    // 8 seasonal/floral flower tiles x 1 = 8
    for (let f = 34; f < 42; f++) {
      expect(isFlowerTile(f)).toBe(true);
      expect(counts.get(f)).toBe(1);
    }
  });

  it('detects standard winning hands and rejects seven pairs by default', () => {
    const standardHand = [
      TILE.W1, TILE.W2, TILE.W3,
      TILE.T4, TILE.T5, TILE.T6,
      TILE.B7, TILE.B8, TILE.B9,
      TILE.EAST, TILE.EAST, TILE.EAST,
      TILE.ZHONG, TILE.ZHONG,
    ];
    expect(canWin(standardHand, 0)).toBe(true);

    const sevenPairs = [
      TILE.W1, TILE.W1, TILE.W3, TILE.W3,
      TILE.T2, TILE.T2, TILE.T8, TILE.T8,
      TILE.B5, TILE.B5, TILE.EAST, TILE.EAST,
      TILE.FA, TILE.FA,
    ];
    // Changshu Mahjong has NO 七对 (only 对对胡 / standard 4 sets + 1 pair)
    expect(canWin(sevenPairs, 0)).toBe(false);
    expect(canWin(sevenPairs, 0, true)).toBe(true);

    const notWinning = [...standardHand.slice(0, 13), TILE.FA];
    expect(canWin(notWinning, 0)).toBe(false);

    const waiting = getWaitingTiles(standardHand.slice(0, 13), 0);
    expect(waiting).toEqual([TILE.ZHONG]);
  });
});

describe('Flower Scoring & Thresholds', () => {
  it('stacks 清一色 (+10) + 对对胡 (+5) with base, flowers, menqing, zimo, and cap', () => {
    // All Wan triplets + Wan pair (concealed, menqing, zimo, 2 flower tiles)
    const hand = [
      TILE.W1, TILE.W1, TILE.W1,
      TILE.W3, TILE.W3, TILE.W3,
      TILE.W5, TILE.W5, TILE.W5,
      TILE.W7, TILE.W7, TILE.W7,
      TILE.W9, TILE.W9,
    ];

    const score = evaluateWinningHand({
      concealedTiles: hand,
      melds: [],
      flowers: [TILE.SPRING, TILE.PLUM],
      winningTile: TILE.W9,
      winType: 'ZIMO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: {
        ...DEFAULT_SCORING_CONFIG,
        maxFlowers: 30,
      },
    });

    expect(score).not.toBeNull();
    expect(score!.patterns).toContain('QING_YI_SE');
    expect(score!.patterns).toContain('DUI_DUI_HU');
    // Breakdown: 底花(1) + 花牌(2) + 门清(1) + 自摸(1) + 清一色(10) + 对对胡(5) = 20
    expect(score!.rawTotal).toBe(20);
    expect(score!.cappedTotal).toBe(20);

    // Verify configurable cap (e.g., maxFlowers = 15)
    const capped = evaluateWinningHand({
      concealedTiles: hand,
      melds: [],
      flowers: [TILE.SPRING, TILE.PLUM],
      winningTile: TILE.W9,
      winType: 'ZIMO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: {
        ...DEFAULT_SCORING_CONFIG,
        maxFlowers: 15,
      },
    });
    expect(capped!.rawTotal).toBe(20);
    expect(capped!.cappedTotal).toBe(15);
  });

  it('scores seat flowers (正花 = 2), dragons/winds, kongs, 大吊车, 杠上开花, 海底捞月', () => {
    const melds: Meld[] = [
      { type: 'PENG', tiles: [TILE.ZHONG, TILE.ZHONG, TILE.ZHONG], claimedTile: TILE.ZHONG, fromPlayer: 1 },
      { type: 'MING_GANG', tiles: [TILE.EAST, TILE.EAST, TILE.EAST, TILE.EAST], claimedTile: TILE.EAST, fromPlayer: 2 },
      { type: 'AN_GANG', tiles: [TILE.W2, TILE.W2, TILE.W2, TILE.W2], claimedTile: TILE.W2, fromPlayer: 0 },
      { type: 'BU_GANG', tiles: [TILE.W5, TILE.W5, TILE.W5, TILE.W5], claimedTile: TILE.W5, fromPlayer: 3 },
    ];
    // 4 melds down + 1 pair in hand = 大吊车 + 对对胡 + 混一色!
    const score = evaluateWinningHand({
      concealedTiles: [TILE.W9, TILE.W9],
      melds,
      flowers: [TILE.SPRING, TILE.SUMMER], // seatWind=0 (East): SPRING is 正花(2), SUMMER is 1
      winningTile: TILE.W9,
      winType: 'ZIMO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: true,
      isLastTile: true,
      scoring: {
        ...DEFAULT_SCORING_CONFIG,
        enableSeatFlower: true,
        seatFlowerValue: 2,
        maxFlowers: 0, // unlimited
      },
    });

    expect(score).not.toBeNull();
    expect(score!.isMenQing).toBe(false);
    expect(score!.patterns).toEqual(
      expect.arrayContaining([
        'HUN_YI_SE',
        'DUI_DUI_HU',
        'DA_DIAO_CHE',
        'GANG_SHANG_KAI_HUA',
        'HAI_DI_LAO_YUE',
      ]),
    );
    // 底花(1) + 花牌(2+1=3) + 自摸(1) + 箭牌明刻(1) + 风牌明杠(3) + 普通暗杠(2) + 普通明杠(1)
    // + 混一色(5) + 对对胡(5) + 大吊车(5) + 杠上开花(5) + 海底捞月(5) = 37
    expect(score!.rawTotal).toBe(37);
  });

  it('enforces 两花自摸三花冲, 门清无花可自摸, and 吃碰无花摸花杠上开花', () => {
    const melds: Meld[] = [
      { type: 'CHI', tiles: [TILE.W1, TILE.W2, TILE.W3], claimedTile: TILE.W1, fromPlayer: 3 },
    ];
    const hand = [
      TILE.T2, TILE.T3, TILE.T4,
      TILE.B5, TILE.B6, TILE.B7,
      TILE.W7, TILE.W8, TILE.W9,
      TILE.T9, TILE.T9,
    ];

    // 1. 吃碰后 0 花：不能冲，也不能普通自摸
    const exposed0DianPao = evaluateWinningHand({
      concealedTiles: hand,
      melds,
      flowers: [],
      winningTile: TILE.T2,
      winType: 'DIAN_PAO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: DEFAULT_SCORING_CONFIG,
    })!;
    expect(exposed0DianPao.thresholdFlowers).toBe(0);
    expect(meetsWinThreshold(exposed0DianPao, 'DIAN_PAO', DEFAULT_SCORING_CONFIG)).toBe(false);

    const exposed0ZiMo = evaluateWinningHand({
      concealedTiles: hand,
      melds,
      flowers: [],
      winningTile: TILE.T2,
      winType: 'ZIMO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: DEFAULT_SCORING_CONFIG,
    })!;
    expect(meetsWinThreshold(exposed0ZiMo, 'ZIMO', DEFAULT_SCORING_CONFIG)).toBe(false);

    // 2. 吃碰后原本无花，摸到 1 个花补牌自摸 -> 触发杠上开花，可以胡！
    const exposedFlowerGangKai = evaluateWinningHand({
      concealedTiles: hand,
      melds,
      flowers: [TILE.SPRING],
      winningTile: TILE.T2,
      winType: 'ZIMO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isAfterFlowerDraw: true,
      isLastTile: false,
      scoring: DEFAULT_SCORING_CONFIG,
    })!;
    expect(exposedFlowerGangKai.patterns).toContain('GANG_SHANG_KAI_HUA');
    expect(meetsWinThreshold(exposedFlowerGangKai, 'ZIMO', DEFAULT_SCORING_CONFIG)).toBe(true);

    // 3. 吃碰后 2 花：只能自摸，不能冲
    const exposed2ZiMo = evaluateWinningHand({
      concealedTiles: hand,
      melds,
      flowers: [TILE.SPRING, TILE.SUMMER],
      winningTile: TILE.T2,
      winType: 'ZIMO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: DEFAULT_SCORING_CONFIG,
    })!;
    expect(exposed2ZiMo.thresholdFlowers).toBe(2);
    expect(meetsWinThreshold(exposed2ZiMo, 'ZIMO', DEFAULT_SCORING_CONFIG)).toBe(true);
    expect(meetsWinThreshold(exposed2ZiMo, 'DIAN_PAO', DEFAULT_SCORING_CONFIG)).toBe(false);

    // 4. 吃碰后 3 花：可以冲
    const exposed3DianPao = evaluateWinningHand({
      concealedTiles: hand,
      melds,
      flowers: [TILE.SPRING, TILE.SUMMER, TILE.BAI],
      winningTile: TILE.T2,
      winType: 'DIAN_PAO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: DEFAULT_SCORING_CONFIG,
    })!;
    expect(exposed3DianPao.thresholdFlowers).toBe(3);
    expect(meetsWinThreshold(exposed3DianPao, 'DIAN_PAO', DEFAULT_SCORING_CONFIG)).toBe(true);

    // 5. 门清 0 花：既可以自摸，也可以接冲
    const menQingHand = [TILE.W1, TILE.W2, TILE.W3, ...hand];
    const menQing0ZiMo = evaluateWinningHand({
      concealedTiles: menQingHand,
      melds: [],
      flowers: [],
      winningTile: TILE.T2,
      winType: 'ZIMO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: DEFAULT_SCORING_CONFIG,
    })!;
    expect(menQing0ZiMo.isMenQing).toBe(true);
    expect(meetsWinThreshold(menQing0ZiMo, 'ZIMO', DEFAULT_SCORING_CONFIG)).toBe(true);
    expect(meetsWinThreshold(menQing0ZiMo, 'DIAN_PAO', DEFAULT_SCORING_CONFIG)).toBe(true);
  });

  it('scores authentic Changshu bonuses: 四花齐, 独听(嵌张/边张/单吊), 补花杠上开花, and 天胡', () => {
    // Kanchan (嵌张): W2 + W4 waiting exclusively on W3
    const kanchanHand = [
      TILE.W2, TILE.W3, TILE.W4,
      TILE.T5, TILE.T6, TILE.T7,
      TILE.B2, TILE.B3, TILE.B4,
      TILE.B7, TILE.B8, TILE.B9,
      TILE.T1, TILE.T1,
    ];
    const score = evaluateWinningHand({
      concealedTiles: kanchanHand,
      melds: [],
      flowers: [TILE.SPRING, TILE.SUMMER, TILE.AUTUMN, TILE.WINTER, TILE.BAI, TILE.BAI, TILE.BAI, TILE.BAI],
      winningTile: TILE.W3,
      winType: 'ZIMO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isAfterFlowerDraw: true,
      isLastTile: false,
      isTianHu: true,
      scoring: { ...DEFAULT_SCORING_CONFIG, maxFlowers: 0 },
    });

    expect(score).not.toBeNull();
    const codes = score!.items.map((i) => i.code);
    expect(codes).toContain('FOUR_SEASONS');
    expect(codes).toContain('FOUR_BAI');
    expect(codes).toContain('DU_TING');
    expect(codes).toContain('GANG_SHANG_KAI_HUA');
    expect(codes).toContain('TIAN_HU');
    // 底花(1) + 花牌(8) + 四季齐(2) + 四白板齐(2) + 门清(1) + 自摸(1) + 杠上开花(5) + 天胡(10) + 独听嵌张(1) = 31
    expect(score!.rawTotal).toBe(31);
  });

  it('scores honor tiles (东南西北发财红中): 碰=1花, 暗刻=2花, 明/补杠=3花, 暗杠=4花', () => {
    // 1. 碰红中 (1花) + 手中暗刻北风 (2花) -> 合计 thresholdFlowers = 3花，可直接满足三花冲！
    const pengAndAnKe = evaluateWinningHand({
      concealedTiles: [
        TILE.NORTH, TILE.NORTH, TILE.NORTH,
        TILE.W1, TILE.W2, TILE.W3,
        TILE.T4, TILE.T5, TILE.T6,
        TILE.B8, TILE.B8,
      ],
      melds: [
        { type: 'PENG', tiles: [TILE.ZHONG, TILE.ZHONG, TILE.ZHONG], claimedTile: TILE.ZHONG, fromPlayer: 1 },
      ],
      flowers: [],
      winningTile: TILE.W1,
      winType: 'DIAN_PAO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: DEFAULT_SCORING_CONFIG,
    })!;
    expect(pengAndAnKe.thresholdFlowers).toBe(3);
    expect(meetsWinThreshold(pengAndAnKe, 'DIAN_PAO', DEFAULT_SCORING_CONFIG)).toBe(true);
    // 底花(1) + 箭牌明刻(1) + 风牌暗刻(2) = 4
    expect(pengAndAnKe.rawTotal).toBe(4);

    // 2. 碰后再补杠西风 (3花) -> 单独即满足三花冲！
    const buGangWind = evaluateWinningHand({
      concealedTiles: [
        TILE.W1, TILE.W2, TILE.W3,
        TILE.T4, TILE.T5, TILE.T6,
        TILE.B2, TILE.B3, TILE.B4,
        TILE.B8, TILE.B8,
      ],
      melds: [
        { type: 'BU_GANG', tiles: [TILE.WEST, TILE.WEST, TILE.WEST, TILE.WEST], claimedTile: TILE.WEST, fromPlayer: 2 },
      ],
      flowers: [],
      winningTile: TILE.W1,
      winType: 'DIAN_PAO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: DEFAULT_SCORING_CONFIG,
    })!;
    expect(buGangWind.thresholdFlowers).toBe(3);
    expect(meetsWinThreshold(buGangWind, 'DIAN_PAO', DEFAULT_SCORING_CONFIG)).toBe(true);
    // 底花(1) + 风牌明杠(3) = 4
    expect(buGangWind.rawTotal).toBe(4);

    // 3. 暗杠发财 (4花) + 门清 (1花) + 底花 (1花) = 6花
    const anGangDragon = evaluateWinningHand({
      concealedTiles: [
        TILE.W1, TILE.W2, TILE.W3,
        TILE.T4, TILE.T5, TILE.T6,
        TILE.B2, TILE.B3, TILE.B4,
        TILE.B8, TILE.B8,
      ],
      melds: [
        { type: 'AN_GANG', tiles: [TILE.FA, TILE.FA, TILE.FA, TILE.FA], claimedTile: TILE.FA, fromPlayer: 0 },
      ],
      flowers: [],
      winningTile: TILE.W1,
      winType: 'DIAN_PAO',
      seatWind: 0,
      roundWind: 0,
      isAfterKong: false,
      isLastTile: false,
      scoring: DEFAULT_SCORING_CONFIG,
    })!;
    expect(anGangDragon.isMenQing).toBe(true);
    expect(anGangDragon.thresholdFlowers).toBe(5); // 箭牌暗杠(4) + 门清(1)
    expect(anGangDragon.rawTotal).toBe(6); // + 底花(1)
  });
});
