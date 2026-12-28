import {
  countTiles,
  getTileRank,
  getTileSuit,
  isDragonTile,
  isHonorTile,
  isSeatFlower,
  isSuitedTile,
  isWindTile,
  PLAYABLE_TILE_KINDS,
  TILE,
} from '../core/tiles.js';
import type {
  Action,
  PlayerId,
  PlayerObservation,
  TileKind,
} from '../core/types.js';
import {
  calculateShantenFromCounts,
  calculateUkeire,
} from './shanten.js';

export interface DiscardEvaluation {
  tile: TileKind;
  score: number;
  shanten: number;
  ukeire: number;
  chengBaoPenalty: number;
  safetyBonus: number;
}

/**
 * Counts all playable tiles (0..33) visible to the observer:
 * observer's own hand + all discards + all unmasked melds.
 */
export function buildVisibleCounts(obs: PlayerObservation): number[] {
  const visible = new Array<number>(PLAYABLE_TILE_KINDS).fill(0);

  for (const t of obs.myHand) {
    if (t >= 0 && t < PLAYABLE_TILE_KINDS) {
      visible[t]! += 1;
    }
  }

  for (const p of obs.players) {
    for (const t of p.discards) {
      if (t >= 0 && t < PLAYABLE_TILE_KINDS) {
        visible[t]! += 1;
      }
    }
    for (const m of p.melds) {
      for (const t of m.tiles) {
        if (t >= 0 && t < PLAYABLE_TILE_KINDS) {
          visible[t]! += 1;
        }
      }
    }
  }

  return visible;
}

function isRelevantWind(tile: TileKind, obs: PlayerObservation): boolean {
  if (!isWindTile(tile)) return false;
  const scoring = obs.config.scoring;
  if (!scoring.onlySeatOrRoundWind) return true;
  const me = obs.players[obs.observerId];
  const w = tile - TILE.EAST;
  return w === me.seatWind || w === obs.roundWind;
}

/**
 * Estimates the observer's currently guaranteed threshold flowers (excluding 底花 & 自摸).
 * Matches Changshu's "两花自摸三花冲" threshold calculation.
 */
export function estimateGuaranteedFlowers(obs: PlayerObservation): {
  total: number;
  isMenQing: boolean;
  withoutMenQing: number;
} {
  const me = obs.players[obs.observerId];
  const s = obs.config.scoring;
  let total = 0;

  for (const f of me.flowers) {
    if (s.enableSeatFlower && isSeatFlower(f, me.seatWind)) {
      total += s.seatFlowerValue;
    } else {
      total += s.flowerTileValue;
    }
  }

  // 四花齐奖励 (春夏秋冬 / 梅兰竹菊 / 四白板)
  if (s.fourFlowerSetBonus > 0 && me.flowers.length >= 4) {
    const fSet = new Set(me.flowers);
    if (fSet.has(TILE.SPRING) && fSet.has(TILE.SUMMER) && fSet.has(TILE.AUTUMN) && fSet.has(TILE.WINTER)) {
      total += s.fourFlowerSetBonus;
    }
    if (fSet.has(TILE.PLUM) && fSet.has(TILE.ORCHID) && fSet.has(TILE.BAMBOO) && fSet.has(TILE.CHRYSANTHEMUM)) {
      total += s.fourFlowerSetBonus;
    }
    if (me.flowers.filter((f) => f === TILE.BAI).length === 4) {
      total += s.fourFlowerSetBonus;
    }
  }

  const isMenQing = me.melds.every((m) => m.type === 'AN_GANG');

  for (const m of me.melds) {
    const t = m.tiles[0]!;
    if (t < 0) continue;
    if (isDragonTile(t)) {
      if (m.type === 'PENG') total += s.dragonMingKe;
      else if (m.type === 'AN_GANG') total += s.dragonAnGang;
      else total += s.dragonMingGang;
    } else if (isRelevantWind(t, obs)) {
      if (m.type === 'PENG') total += s.windMingKe;
      else if (m.type === 'AN_GANG') total += s.windAnGang;
      else total += s.windMingGang;
    } else if (isSuitedTile(t)) {
      if (m.type === 'AN_GANG') total += s.normalAnGang;
      else if (m.type === 'MING_GANG' || m.type === 'BU_GANG') total += s.normalMingGang;
    }
  }

  // Concealed honor triplets (手中暗刻: 东南西北/中/发各 3 张 = 2 花)
  const handCounts = countTiles(obs.myHand);
  for (let t = TILE.EAST; t <= TILE.FA; t++) {
    if (handCounts[t]! >= 3) {
      if (isDragonTile(t)) total += s.dragonAnKe;
      else if (isRelevantWind(t, obs)) total += s.windAnKe;
    }
  }

  const withoutMenQing = total;
  if (isMenQing) {
    total += s.menQingFlower;
  }

  return { total, isMenQing, withoutMenQing };
}

/**
 * Computes suit distribution across hand + own melds to detect flush (混一色/清一色) potential.
 */
function analyzeSuitDistribution(
  counts: readonly number[],
  obs: PlayerObservation,
): {
  dominantSuit: 'wan' | 'tiao' | 'tong';
  dominantSuitCount: number;
  honorCount: number;
  offSuitCount: number;
  totalTiles: number;
} {
  const me = obs.players[obs.observerId];
  let wan = 0;
  let tiao = 0;
  let tong = 0;
  let honor = 0;

  for (let i = 0; i < 9; i++) wan += counts[i]!;
  for (let i = 9; i < 18; i++) tiao += counts[i]!;
  for (let i = 18; i < 27; i++) tong += counts[i]!;
  for (let i = 27; i < PLAYABLE_TILE_KINDS; i++) honor += counts[i]!;

  for (const m of me.melds) {
    const t = m.tiles[0]!;
    if (t < 0) continue;
    const suit = getTileSuit(t);
    if (suit === 'wan') wan += 3;
    else if (suit === 'tiao') tiao += 3;
    else if (suit === 'tong') tong += 3;
    else if (suit === 'wind' || suit === 'dragon') honor += 3;
  }

  let dominantSuit: 'wan' | 'tiao' | 'tong' = 'wan';
  let dominantSuitCount = wan;
  if (tiao > dominantSuitCount) {
    dominantSuit = 'tiao';
    dominantSuitCount = tiao;
  }
  if (tong > dominantSuitCount) {
    dominantSuit = 'tong';
    dominantSuitCount = tong;
  }

  const totalTiles = wan + tiao + tong + honor;
  const offSuitCount = totalTiles - dominantSuitCount - honor;

  return {
    dominantSuit,
    dominantSuitCount,
    honorCount: honor,
    offSuitCount,
    totalTiles,
  };
}

/**
 * Calculates anti-ChengBao (防承包) risk penalty for discarding `tile`.
 * When we have already fed an opponent (threshold - 1) times (e.g., 2 melds),
 * any tile they could PENG or CHI receives an extremely high penalty.
 */
export function calculateChengBaoPenalty(
  obs: PlayerObservation,
  tile: TileKind,
  visibleCounts: readonly number[],
): number {
  const myId = obs.observerId;
  const threshold = obs.config.chengBaoThreshold;
  if (threshold <= 0) return 0;
  const nextId = ((myId + 1) % 4) as PlayerId;
  const unseenCopies = Math.max(0, 4 - visibleCounts[tile]!);
  let penalty = 0;

  for (let opp = 0; opp < 4; opp++) {
    if (opp === myId) continue;
    const fedCount = obs.feedMatrix[myId][opp]!;
    if (fedCount < threshold - 2) continue;

    const oppView = obs.players[opp]!;
    const oppDiscardedSame = oppView.discards.includes(tile);

    // Check PENG/MING_GANG risk: opponent can only PENG if >= 2 unseen copies exist
    const canBePenged = unseenCopies >= 2;

    // Check CHI risk: only next player when allowChi is enabled and tile is suited
    let liveChiCombos = 0;
    if (obs.config.allowChi && opp === nextId && isSuitedTile(tile)) {
      const rank = getTileRank(tile);
      const hasUnseen = (t: TileKind): boolean => 4 - visibleCounts[t]! >= 1;
      if (rank >= 3 && hasUnseen(tile - 2) && hasUnseen(tile - 1)) liveChiCombos++;
      if (rank >= 2 && rank <= 8 && hasUnseen(tile - 1) && hasUnseen(tile + 1)) liveChiCombos++;
      if (rank <= 7 && hasUnseen(tile + 1) && hasUnseen(tile + 2)) liveChiCombos++;
    }

    if (fedCount >= threshold - 1) {
      // RED ALERT: feeding 1 more meld triggers 承包!
      if (canBePenged) {
        penalty += oppDiscardedSame ? 350 : 2800;
      }
      if (liveChiCombos > 0) {
        penalty += Math.min(3200, liveChiCombos * 1250);
      }
    } else if (fedCount === threshold - 2) {
      // YELLOW ALERT: already fed 1 meld, stay cautious
      if (canBePenged && !oppDiscardedSame) {
        penalty += 55;
      }
      if (liveChiCombos > 0) {
        penalty += liveChiCombos * 25;
      }
    }
  }

  return penalty;
}

/**
 * Calculates defensive safety bonus for discarding `tile` based on discard rivers and game stage.
 */
function calculateSafetyBonus(
  obs: PlayerObservation,
  tile: TileKind,
  visibleCounts: readonly number[],
): number {
  let discardCount = 0;
  for (const p of obs.players) {
    for (const d of p.discards) {
      if (d === tile) discardCount++;
    }
  }

  const lateGameFactor = obs.remainingWallCount < 35 ? 1.8 : 1.0;
  const maxOppMelds = Math.max(
    ...obs.players
      .filter((p) => p.id !== obs.observerId)
      .map((p) => p.melds.length),
  );
  const dangerScale = lateGameFactor * (maxOppMelds >= 2 ? 1.5 : 1.0);

  let bonus = 0;

  // Previously discarded tiles (熟张 / genbutsu) are much safer
  if (discardCount >= 3) {
    bonus += 38 * dangerScale;
  } else if (discardCount === 2) {
    bonus += 24 * dangerScale;
  } else if (discardCount === 1) {
    bonus += 10 * dangerScale;
  } else {
    // Unseen tile: middle suited tiles are riskier in late game
    if (isSuitedTile(tile)) {
      const rank = getTileRank(tile);
      if (rank >= 4 && rank <= 6) {
        bonus -= 12 * dangerScale;
      } else if (rank === 3 || rank === 7) {
        bonus -= 6 * dangerScale;
      }
    } else if (visibleCounts[tile]! >= 2) {
      // Honor tile with multiple copies already accounted for
      bonus += 8 * dangerScale;
    }
  }

  return bonus;
}

/**
 * Evaluates a candidate DISCARD action from the current hand.
 */
export function evaluateDiscard(
  obs: PlayerObservation,
  discardTile: TileKind,
  visibleCounts: readonly number[],
): DiscardEvaluation {
  const me = obs.players[obs.observerId];
  const meldCount = me.melds.length;
  const counts = countTiles(obs.myHand);
  counts[discardTile]! -= 1;

  const shantenInfo = calculateShantenFromCounts(counts, meldCount);
  const ukeireInfo = calculateUkeire(counts, meldCount, visibleCounts);
  const { shanten, ukeire } = ukeireInfo;

  // 1. Base speed score: lower shanten + higher ukeire
  let score = -shanten * 1000;
  if (shanten === 0) {
    // Tenpai: live wait count is crucial
    score += ukeire * 36;
  } else {
    score += ukeire * 18;
  }

  // 2. Pattern affinity (混一色 / 清一色 / 对对胡 / 七对)
  const suitInfo = analyzeSuitDistribution(counts, obs);
  const flushWeight =
    suitInfo.dominantSuitCount >= 8 && suitInfo.honorCount <= 1
      ? 26 // Strong 清一色 pull
      : suitInfo.dominantSuitCount >= 7 ||
          (suitInfo.dominantSuitCount + suitInfo.honorCount >= 10 && suitInfo.offSuitCount <= 3)
        ? 18 // Strong 混一色 pull
        : 0;

  if (flushWeight > 0) {
    // Reward keeping dominant suit & shedding off-suit tiles
    score += suitInfo.dominantSuitCount * flushWeight;
    score -= suitInfo.offSuitCount * (flushWeight * 2.2);
    // If aiming for 清一色 (no honors yet or 1 isolated honor), lightly shed honors too
    if (suitInfo.dominantSuitCount >= 8 && suitInfo.honorCount <= 1) {
      score -= suitInfo.honorCount * 14;
    }
  }

  // Count pairs & triplets in remaining hand + pung/kong melds for 对对胡 / 七对
  let pairs = 0;
  let triplets = 0;
  for (let i = 0; i < PLAYABLE_TILE_KINDS; i++) {
    const c = counts[i]!;
    if (c >= 3) triplets++;
    else if (c === 2) pairs++;
  }
  const hasChiMeld = me.melds.some((m) => m.type === 'CHI');
  const pungMeldCount = me.melds.filter((m) => m.type !== 'CHI').length;

  if (!hasChiMeld && triplets + pungMeldCount + pairs >= 4) {
    // Boost 对对胡 potential
    score += triplets * 24 + pairs * 12;
  }
  if (
    obs.config.allowSevenPairs &&
    meldCount === 0 &&
    shantenInfo.sevenPairsShanten <= shantenInfo.standardShanten
  ) {
    score += pairs * 16;
  }

  // 3. 起胡门槛 awareness (avoid 0-flower exposed 平胡 that cannot DianPao)
  const flowerInfo = estimateGuaranteedFlowers(obs);
  const needsFlowers = flowerInfo.total < obs.config.scoring.minDianPaoFlowers;
  const vulnerableIfExposed =
    flowerInfo.isMenQing && flowerInfo.withoutMenQing < obs.config.scoring.minDianPaoFlowers;

  if (needsFlowers || vulnerableIfExposed) {
    // Value keeping pairs/triplets of Dragons (中/发) and relevant Winds for guaranteed flowers
    for (let i = TILE.EAST; i <= TILE.FA; i++) {
      const isValueHonor = isDragonTile(i) || isRelevantWind(i, obs);
      if (!isValueHonor) continue;
      const c = counts[i]!;
      if (c >= 3) score += needsFlowers ? 120 : 45;
      else if (c === 2) score += needsFlowers ? 55 : 22;
    }
  }

  // 4. Tie-breaker: discard isolated honors/terminals slightly before connected middle tiles
  if (isHonorTile(discardTile)) {
    score += 4;
  } else {
    const rank = getTileRank(discardTile);
    if (rank === 1 || rank === 9) score += 2;
  }

  // 5. Defensive safety & Anti-ChengBao penalty
  const safetyBonus = calculateSafetyBonus(obs, discardTile, visibleCounts);
  const chengBaoPenalty = calculateChengBaoPenalty(obs, discardTile, visibleCounts);

  score += safetyBonus - chengBaoPenalty;

  return {
    tile: discardTile,
    score,
    shanten,
    ukeire,
    chengBaoPenalty,
    safetyBonus,
  };
}

/**
 * Evaluates whether a claiming action (CHI, PENG, MING_GANG) is better than PASS.
 * Returns a positive score delta if claiming is beneficial, or negative if PASS is preferred.
 */
export function evaluateMeldClaim(
  obs: PlayerObservation,
  action: Extract<Action, { type: 'CHI' | 'PENG' | 'MING_GANG' }>,
  visibleCounts: readonly number[],
): number {
  const me = obs.players[obs.observerId];
  const meldCount = me.melds.length;
  const countsBefore = countTiles(obs.myHand);
  const shantenBefore = calculateShantenFromCounts(countsBefore, meldCount).shanten;

  // Build hypothetical hand after claim
  const countsAfter = [...countsBefore];
  if (action.type === 'PENG') {
    countsAfter[action.tile]! -= 2;
  } else if (action.type === 'MING_GANG') {
    countsAfter[action.tile]! -= 3;
  } else {
    let skipped = false;
    for (const t of action.meldTiles) {
      if (t === action.tile && !skipped) {
        skipped = true;
        continue;
      }
      countsAfter[t]! -= 1;
    }
  }

  const newMeldCount = meldCount + 1;
  let shantenAfter: number;

  if (action.type === 'MING_GANG') {
    // After MING_GANG, we draw a replacement tile (so current hand is 3k+1 tiles, same parity as before!)
    shantenAfter = calculateShantenFromCounts(countsAfter, newMeldCount).shanten;
  } else {
    // After CHI/PENG, we must discard 1 tile -> find best resulting shanten
    shantenAfter = 99;
    for (let t = 0; t < PLAYABLE_TILE_KINDS; t++) {
      if (countsAfter[t]! <= 0) continue;
      countsAfter[t]! -= 1;
      const s = calculateShantenFromCounts(countsAfter, newMeldCount).shanten;
      countsAfter[t]! += 1;
      if (s < shantenAfter) {
        shantenAfter = s;
      }
    }
  }

  const shantenImprovement = shantenBefore - shantenAfter;

  // Check if claiming breaks 门清 without enough flowers to satisfy 起胡门槛
  const flowerInfo = estimateGuaranteedFlowers(obs);
  const isValueHonorClaim =
    action.type !== 'CHI' && (isDragonTile(action.tile) || isRelevantWind(action.tile, obs));
  const claimAddsFlowers =
    isValueHonorClaim || action.type === 'MING_GANG';

  const suitInfo = analyzeSuitDistribution(countsAfter, obs);
  const strongFlush =
    suitInfo.dominantSuitCount >= 7 &&
    (isHonorTile(action.tile) || getTileSuit(action.tile) === suitInfo.dominantSuit);

  const breakingMenQingDanger =
    flowerInfo.isMenQing &&
    !claimAddsFlowers &&
    !strongFlush &&
    flowerInfo.withoutMenQing < obs.config.scoring.minZiMoFlowers;

  if (breakingMenQingDanger) {
    // Avoid breaking menqing when < 2 flowers (would lose MenQing free-zimo and fail 两花自摸!)
    return -500;
  }

  // Value-honor PENG / MING_GANG adds guaranteed flowers
  if (isValueHonorClaim) {
    if (shantenAfter <= shantenBefore) {
      return 350 + shantenImprovement * 250;
    }
    return -100;
  }

  // Suited MING_GANG: worth +1 flower, take if it doesn't hurt shanten and wall isn't nearly empty
  if (action.type === 'MING_GANG') {
    if (shantenAfter <= shantenBefore && obs.remainingWallCount > 6) {
      return 160 + shantenImprovement * 200;
    }
    return -150;
  }

  // Standard PENG / CHI: must strictly improve shanten (or maintain shanten while advancing a flush)
  if (shantenImprovement <= 0) {
    if (strongFlush && shantenImprovement === 0 && action.type === 'PENG') {
      return 60;
    }
    return -200;
  }

  // If currently menqing, be slightly selective early unless reaching tenpai or strong pattern
  let score = shantenImprovement * 300;
  if (flowerInfo.isMenQing && shantenAfter > 0 && !strongFlush && obs.remainingWallCount > 45) {
    // Keep menqing value (+1 flower + concealed flexibility) unless PENG accelerates well
    score -= action.type === 'CHI' ? 320 : 120;
  }

  if (shantenAfter === 0) {
    // Reaching tenpai immediately is very valuable
    score += 220;
  }
  if (strongFlush) {
    score += 180;
  }

  // Avoid claiming if we are already close to being tenpai with high ukeire? Handled via shantenAfter.
  // Small tie-breaker using visibleCounts for CHI choice
  if (action.type === 'CHI') {
    score -= 20; // Slightly prefer PENG over CHI when tied
    // Prefer keeping middle tiles in hand rather than consuming them if multiple CHI options exist
    const avgDistFromCenter =
      action.meldTiles.reduce((sum, t) => sum + Math.abs(getTileRank(t) - 5), 0) / 3;
    score += avgDistFromCenter * 5;
    // Slight bonus if claimed tile had few remaining copies
    score += Math.max(0, visibleCounts[action.tile]! - 1) * 3;
  }

  return score;
}

/**
 * Evaluates whether an AN_GANG or BU_GANG on own turn should be declared.
 */
export function evaluateSelfKong(
  obs: PlayerObservation,
  action: Extract<Action, { type: 'AN_GANG' | 'BU_GANG' }>,
): boolean {
  if (obs.remainingWallCount <= 4) {
    return false;
  }

  const me = obs.players[obs.observerId];
  const counts = countTiles(obs.myHand);
  const shantenBefore = calculateShantenFromCounts(counts, me.melds.length).shanten;

  if (action.type === 'AN_GANG') {
    const countsAfter = [...counts];
    countsAfter[action.tile]! -= 4;
    const shantenAfter = calculateShantenFromCounts(countsAfter, me.melds.length + 1).shanten;
    const isHonor = isDragonTile(action.tile) || isRelevantWind(action.tile, obs);
    // AN_GANG preserves MenQing and gives 2-3 flowers! Take whenever it doesn't worsen shanten.
    if (isHonor) return shantenAfter <= shantenBefore + 1;
    return shantenAfter <= shantenBefore;
  }

  // BU_GANG: adds 1-2 flowers, slight 抢杠胡 risk in late game
  const countsAfter = [...counts];
  countsAfter[action.tile]! -= 1;
  const shantenAfter = calculateShantenFromCounts(countsAfter, me.melds.length).shanten;
  if (shantenAfter > shantenBefore) {
    return false;
  }

  const isHonor = isDragonTile(action.tile) || isRelevantWind(action.tile, obs);
  if (isHonor) return true;
  return obs.remainingWallCount > 12;
}
