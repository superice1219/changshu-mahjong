import {
  decomposeWinningHand,
  getWaitingTiles,
  type HandDecomposition,
} from './hu.js';
import {
  getTileRank,
  getTileSuit,
  isDragonTile,
  isHonorTile,
  isSeatFlower,
  isSuitedTile,
  isWindTile,
  TILE,
} from './tiles.js';
import type {
  Meld,
  ScoreBreakdown,
  ScoreItem,
  ScoringConfig,
  TileKind,
  WindIndex,
  WinType,
} from './types.js';

export interface ScoreEvaluationContext {
  /** Concealed tiles INCLUDING the winning tile (total = (4 - melds.length) * 3 + 2). */
  concealedTiles: readonly TileKind[];
  melds: readonly Meld[];
  flowers: readonly TileKind[];
  winningTile: TileKind;
  winType: WinType;
  seatWind: WindIndex;
  roundWind: WindIndex;
  isAfterKong: boolean;
  isAfterFlowerDraw?: boolean;
  isLastTile: boolean;
  isTianHu?: boolean;
  isDiHu?: boolean;
  allowSevenPairs?: boolean;
  scoring: ScoringConfig;
}

function isRelevantWind(
  tile: TileKind,
  seatWind: WindIndex,
  roundWind: WindIndex,
  onlySeatOrRoundWind: boolean,
): boolean {
  if (!isWindTile(tile)) return false;
  if (!onlySeatOrRoundWind) return true;
  const windIndex = tile - TILE.EAST;
  return windIndex === seatWind || windIndex === roundWind;
}

function evaluateDecomposition(
  decomp: HandDecomposition,
  ctx: ScoreEvaluationContext,
): ScoreBreakdown {
  const { melds, flowers, winningTile, winType, seatWind, roundWind, isAfterKong, isLastTile, scoring } = ctx;
  const items: ScoreItem[] = [];
  const patterns: string[] = [];

  // 1. 底花 (Base flower)
  if (scoring.baseFlower > 0) {
    items.push({ code: 'BASE', name: '底花', flowers: scoring.baseFlower });
  }

  // 2. 花牌 (Flower tiles, with optional 正花 seat flower)
  let flowerTileTotal = 0;
  let seatFlowerCount = 0;
  for (const f of flowers) {
    if (scoring.enableSeatFlower && isSeatFlower(f, seatWind)) {
      flowerTileTotal += scoring.seatFlowerValue;
      seatFlowerCount++;
    } else {
      flowerTileTotal += scoring.flowerTileValue;
    }
  }
  if (flowerTileTotal > 0) {
    const label =
      scoring.enableSeatFlower && seatFlowerCount > 0
        ? `花牌(${flowers.length}张,含正花${seatFlowerCount}张)`
        : `花牌(${flowers.length}张)`;
    items.push({ code: 'FLOWER_TILES', name: label, flowers: flowerTileTotal });
  }

  // 2b. 四花齐奖励 (春夏秋冬 / 梅兰竹菊 / 四白板)
  if (scoring.fourFlowerSetBonus > 0 && flowers.length >= 4) {
    const flowerSet = new Set(flowers);
    if (
      flowerSet.has(TILE.SPRING) &&
      flowerSet.has(TILE.SUMMER) &&
      flowerSet.has(TILE.AUTUMN) &&
      flowerSet.has(TILE.WINTER)
    ) {
      items.push({
        code: 'FOUR_SEASONS',
        name: '四季齐',
        flowers: scoring.fourFlowerSetBonus,
      });
    }
    if (
      flowerSet.has(TILE.PLUM) &&
      flowerSet.has(TILE.ORCHID) &&
      flowerSet.has(TILE.BAMBOO) &&
      flowerSet.has(TILE.CHRYSANTHEMUM)
    ) {
      items.push({
        code: 'FOUR_PLANTS',
        name: '四君子齐',
        flowers: scoring.fourFlowerSetBonus,
      });
    }
    const baiCount = flowers.filter((f) => f === TILE.BAI).length;
    if (baiCount === 4) {
      items.push({
        code: 'FOUR_BAI',
        name: '四白板齐',
        flowers: scoring.fourFlowerSetBonus,
      });
    }
  }

  // 3. 门清 (MenQing: no exposed melds; AN_GANG is allowed)
  const isMenQing = melds.every((m) => m.type === 'AN_GANG');
  if (isMenQing && scoring.menQingFlower > 0) {
    items.push({ code: 'MEN_QING', name: '门清', flowers: scoring.menQingFlower });
  }

  // 4. 自摸 (ZiMo)
  if (winType === 'ZIMO' && scoring.ziMoFlower > 0) {
    items.push({ code: 'ZI_MO', name: '自摸', flowers: scoring.ziMoFlower });
  }

  // 5. 副露刻子/杠子算花 (Melds: Dragons, Winds, Suited Kongs)
  for (const meld of melds) {
    const tile = meld.tiles[0]!;
    if (isDragonTile(tile)) {
      if (meld.type === 'PENG' && scoring.dragonMingKe > 0) {
        items.push({ code: 'DRAGON_MING_KE', name: '箭牌明刻', flowers: scoring.dragonMingKe });
      } else if ((meld.type === 'MING_GANG' || meld.type === 'BU_GANG') && scoring.dragonMingGang > 0) {
        items.push({ code: 'DRAGON_MING_GANG', name: '箭牌明杠', flowers: scoring.dragonMingGang });
      } else if (meld.type === 'AN_GANG' && scoring.dragonAnGang > 0) {
        items.push({ code: 'DRAGON_AN_GANG', name: '箭牌暗杠', flowers: scoring.dragonAnGang });
      }
    } else if (isRelevantWind(tile, seatWind, roundWind, scoring.onlySeatOrRoundWind)) {
      if (meld.type === 'PENG' && scoring.windMingKe > 0) {
        items.push({ code: 'WIND_MING_KE', name: '风牌明刻', flowers: scoring.windMingKe });
      } else if ((meld.type === 'MING_GANG' || meld.type === 'BU_GANG') && scoring.windMingGang > 0) {
        items.push({ code: 'WIND_MING_GANG', name: '风牌明杠', flowers: scoring.windMingGang });
      } else if (meld.type === 'AN_GANG' && scoring.windAnGang > 0) {
        items.push({ code: 'WIND_AN_GANG', name: '风牌暗杠', flowers: scoring.windAnGang });
      }
    } else if (isSuitedTile(tile)) {
      if ((meld.type === 'MING_GANG' || meld.type === 'BU_GANG') && scoring.normalMingGang > 0) {
        items.push({ code: 'NORMAL_MING_GANG', name: '普通牌明杠', flowers: scoring.normalMingGang });
      } else if (meld.type === 'AN_GANG' && scoring.normalAnGang > 0) {
        items.push({ code: 'NORMAL_AN_GANG', name: '普通牌暗杠', flowers: scoring.normalAnGang });
      }
    }
  }

  // 6. 暗刻算花 (Concealed Dragon/Wind triplets in decomposition)
  // If won by DIAN_PAO/QIANG_GANG and the winning tile completes this triplet (not already 3 in hand before win),
  // treat that specific triplet as 明刻; otherwise treat as 暗刻.
  if (decomp.kind === 'STANDARD') {
    let winTileConsumedByTriplet = false;
    const preWinCountOfWinTile =
      ctx.concealedTiles.filter((t) => t === winningTile).length - 1;

    for (const set of decomp.sets) {
      if (set.type !== 'TRIPLET') continue;
      const tile = set.tiles[0];
      const completedByDiscard =
        winType !== 'ZIMO' &&
        tile === winningTile &&
        !winTileConsumedByTriplet &&
        preWinCountOfWinTile < 3;

      if (completedByDiscard) {
        winTileConsumedByTriplet = true;
      }

      if (isDragonTile(tile)) {
        if (completedByDiscard) {
          if (scoring.dragonMingKe > 0) {
            items.push({ code: 'DRAGON_MING_KE', name: '箭牌明刻', flowers: scoring.dragonMingKe });
          }
        } else if (scoring.dragonAnKe > 0) {
          items.push({ code: 'DRAGON_AN_KE', name: '箭牌暗刻', flowers: scoring.dragonAnKe });
        }
      } else if (isRelevantWind(tile, seatWind, roundWind, scoring.onlySeatOrRoundWind)) {
        if (completedByDiscard) {
          if (scoring.windMingKe > 0) {
            items.push({ code: 'WIND_MING_KE', name: '风牌明刻', flowers: scoring.windMingKe });
          }
        } else if (scoring.windAnKe > 0) {
          items.push({ code: 'WIND_AN_KE', name: '风牌暗刻', flowers: scoring.windAnKe });
        }
      }
    }
  }

  // 7. 牌型加花 (Hand Patterns)
  // Collect all playable tiles (concealed + melds) for flush checks
  const allTiles: TileKind[] = [...ctx.concealedTiles];
  for (const m of melds) {
    for (const t of m.tiles) {
      allTiles.push(t);
    }
  }

  const suitedSuits = new Set<string>();
  let hasHonors = false;
  for (const t of allTiles) {
    if (isHonorTile(t)) {
      hasHonors = true;
    } else if (isSuitedTile(t)) {
      suitedSuits.add(getTileSuit(t));
    }
  }

  // 清一色 (Qing Yi Se) vs 混一色 (Hun Yi Se)
  if ((suitedSuits.size === 1 && !hasHonors) || (suitedSuits.size === 0 && hasHonors)) {
    patterns.push('QING_YI_SE');
    if (scoring.qingYiSeFlower > 0) {
      items.push({ code: 'QING_YI_SE', name: '清一色', flowers: scoring.qingYiSeFlower });
    }
  } else if (suitedSuits.size === 1 && hasHonors) {
    patterns.push('HUN_YI_SE');
    if (scoring.hunYiSeFlower > 0) {
      items.push({ code: 'HUN_YI_SE', name: '混一色', flowers: scoring.hunYiSeFlower });
    }
  }

  // 七对 (Qi Dui)
  if (decomp.kind === 'SEVEN_PAIRS') {
    patterns.push('QI_DUI');
    if (scoring.qiDuiFlower > 0) {
      items.push({ code: 'QI_DUI', name: '七对', flowers: scoring.qiDuiFlower });
    }
  }

  // 对对胡 (Dui Dui Hu)
  if (decomp.kind === 'STANDARD') {
    const noChiMelds = melds.every((m) => m.type !== 'CHI');
    const allConcealedTriplets = decomp.sets.every((s) => s.type === 'TRIPLET');
    if (noChiMelds && allConcealedTriplets) {
      patterns.push('DUI_DUI_HU');
      if (scoring.duiDuiHuFlower > 0) {
        items.push({ code: 'DUI_DUI_HU', name: '对对胡', flowers: scoring.duiDuiHuFlower });
      }
    }
  }

  // 大吊车 (Da Diao Che: 4 melds already down, single tile wait for pair)
  if (melds.length === 4) {
    patterns.push('DA_DIAO_CHE');
    if (scoring.daDiaoCheFlower > 0) {
      items.push({ code: 'DA_DIAO_CHE', name: '大吊车', flowers: scoring.daDiaoCheFlower });
    }
  }

  // 杠上开花 (Gang Shang Kai Hua): both after-Kong replacement draw AND after-Flower replacement draw!
  if (winType === 'ZIMO' && (isAfterKong || ctx.isAfterFlowerDraw)) {
    patterns.push('GANG_SHANG_KAI_HUA');
    if (scoring.gangShangKaiHuaFlower > 0) {
      items.push({
        code: 'GANG_SHANG_KAI_HUA',
        name: ctx.isAfterFlowerDraw && !isAfterKong ? '杠上开花(补花)' : '杠上开花',
        flowers: scoring.gangShangKaiHuaFlower,
      });
    }
  }

  // 海底捞月 (Hai Di Lao Yue)
  if (isLastTile) {
    patterns.push('HAI_DI_LAO_YUE');
    if (scoring.haiDiLaoYueFlower > 0) {
      items.push({
        code: 'HAI_DI_LAO_YUE',
        name: '海底捞月',
        flowers: scoring.haiDiLaoYueFlower,
      });
    }
  }

  // 天胡 / 地胡 (Tian Hu / Di Hu)
  if (ctx.isTianHu) {
    patterns.push('TIAN_HU');
    if (scoring.tianHuFlower > 0) {
      items.push({ code: 'TIAN_HU', name: '天胡', flowers: scoring.tianHuFlower });
    }
  } else if (ctx.isDiHu) {
    patterns.push('DI_HU');
    if (scoring.diHuFlower > 0) {
      items.push({ code: 'DI_HU', name: '地胡', flowers: scoring.diHuFlower });
    }
  }

  // 独听加花: 嵌张 / 边张 / 单吊 (only when true single wait and not 大吊车)
  if (
    scoring.duTingFlower > 0 &&
    decomp.kind === 'STANDARD' &&
    melds.length < 4
  ) {
    const preWinHand = [...ctx.concealedTiles];
    const winIdx = preWinHand.indexOf(winningTile);
    if (winIdx !== -1) {
      preWinHand.splice(winIdx, 1);
      const waits = getWaitingTiles(preWinHand, melds.length);
      if (waits.length === 1 && waits[0] === winningTile) {
        let duTingName: string | null = null;
        if (decomp.pair === winningTile) {
          duTingName = '单吊';
        } else {
          for (const set of decomp.sets) {
            if (set.type !== 'SEQUENCE') continue;
            if (set.tiles[1] === winningTile) {
              duTingName = '嵌张';
              break;
            }
            const lowRank = getTileRank(set.tiles[0]);
            const highRank = getTileRank(set.tiles[2]);
            if (
              (lowRank === 1 && set.tiles[2] === winningTile) ||
              (highRank === 9 && set.tiles[0] === winningTile)
            ) {
              duTingName = '边张';
              break;
            }
          }
        }
        if (duTingName) {
          items.push({
            code: 'DU_TING',
            name: `独听(${duTingName})`,
            flowers: scoring.duTingFlower,
          });
        }
      }
    }
  }

  if (patterns.length === 0) {
    patterns.push('PING_HU');
  }

  const rawTotal = items.reduce((sum, item) => sum + item.flowers, 0);
  const thresholdFlowers = items.reduce(
    (sum, item) => (item.code === 'BASE' || item.code === 'ZI_MO' ? sum : sum + item.flowers),
    0,
  );
  const cappedTotal =
    scoring.maxFlowers > 0 ? Math.min(rawTotal, scoring.maxFlowers) : rawTotal;

  return {
    items,
    thresholdFlowers,
    rawTotal,
    cappedTotal,
    isMenQing,
    patterns,
  };
}

/**
 * Evaluates a winning hand and returns the highest-scoring breakdown across all valid decompositions.
 * Returns null if the hand is not a valid winning hand.
 */
export function evaluateWinningHand(ctx: ScoreEvaluationContext): ScoreBreakdown | null {
  const decompositions = decomposeWinningHand(
    ctx.concealedTiles,
    ctx.melds.length,
    ctx.allowSevenPairs ?? false,
  );
  if (decompositions.length === 0) return null;

  let best: ScoreBreakdown | null = null;
  for (const decomp of decompositions) {
    const score = evaluateDecomposition(decomp, ctx);
    if (!best || score.rawTotal > best.rawTotal) {
      best = score;
    }
  }
  return best;
}

/**
 * Checks whether a winning hand meets Changshu Mahjong win thresholds (两花自摸三花冲):
 * - MenQing (门清): can ALWAYS win by BOTH ZIMO and DIAN_PAO/QIANG_GANG even with 0 flowers!
 * - Exposed (吃/碰/明杠后):
 *   - ZIMO: requires thresholdFlowers >= minZiMoFlowers (default 2).
 *           (Drawing a flower and winning on the replacement tile triggers 杠上开花 (+5), satisfying >= 2!)
 *   - DIAN_PAO / QIANG_GANG: requires thresholdFlowers >= minDianPaoFlowers (default 3).
 */
export function meetsWinThreshold(
  score: ScoreBreakdown,
  winType: WinType,
  scoring: ScoringConfig,
): boolean {
  if (score.isMenQing) return true;
  if (winType === 'ZIMO') {
    return score.thresholdFlowers >= scoring.minZiMoFlowers;
  }
  return score.thresholdFlowers >= scoring.minDianPaoFlowers;
}
