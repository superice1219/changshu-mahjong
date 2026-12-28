import { countTiles, PLAYABLE_TILE_KINDS } from '../core/tiles.js';
import type { Action, PlayerId, PlayerObservation, TileKind } from '../core/types.js';
import { buildVisibleCounts, estimateGuaranteedFlowers } from './evaluator.js';
import { calculateShantenFromCounts } from './shanten.js';

/**
 * Fixed discrete action space for Changshu Mahjong neural network policies:
 * -   0..32: DISCARD(tile 0..32)
 * -  33..65: AN_GANG(tile 0..32)
 * -  66..98: BU_GANG(tile 0..32)
 * -      99: CHI_LOW  ([t-2, t-1, t])
 * -     100: CHI_MID  ([t-1, t, t+1])
 * -     101: CHI_HIGH ([t, t+1, t+2])
 * -     102: PENG
 * -     103: MING_GANG
 * -     104: HU (ZIMO / DIAN_PAO / QIANG_GANG)
 * -     105: PASS
 */
export const ACTION_SPACE_SIZE = 106;

export const ACTION_OFFSET = {
  DISCARD: 0,
  AN_GANG: 33,
  BU_GANG: 66,
  CHI_LOW: 99,
  CHI_MID: 100,
  CHI_HIGH: 101,
  PENG: 102,
  MING_GANG: 103,
  HU: 104,
  PASS: 105,
} as const;

/**
 * Fixed seat-invariant observation feature vector length (495 floats in [0, 1]):
 * - [  0..131] (132): Own concealed hand thermometer planes (33 x 4: count >= 1,2,3,4)
 * - [132..164] ( 33): Own melds tile counts / 4
 * - [165..263] ( 99): Relative opponents' (1,2,3) melds tile counts / 4
 * - [264..395] (132): Relative seats' (0,1,2,3) discard rivers / 4
 * - [396..428] ( 33): Global visible tile counts / 4
 * - [429..461] ( 33): Focus tile one-hot (pendingTile in response phase, or myLastDrawnTile)
 * - [462..465] (  4): Relative seats' flower counts / 8
 * - [466..469] (  4): Relative seats' meld counts / 4
 * - [470..473] (  4): Relative seats' hand counts / 14
 * - [474..482] (  9): Feed matrix & ChengBao risk (myFedToOpp[1..3], oppFedToMe[1..3], myAlert[1..3])
 * - [483..494] ( 12): Game context scalars (wall, turn, phase, trigger, dealer, winds, chi, flowers, threshold, menqing, shanten)
 */
export const FEATURE_DIM = 495;

function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

/**
 * Maps any legal game Action to its deterministic discrete index in [0, ACTION_SPACE_SIZE - 1].
 */
export function actionToIndex(action: Action): number {
  switch (action.type) {
    case 'DISCARD':
      return ACTION_OFFSET.DISCARD + action.tile;
    case 'AN_GANG':
      return ACTION_OFFSET.AN_GANG + action.tile;
    case 'BU_GANG':
      return ACTION_OFFSET.BU_GANG + action.tile;
    case 'CHI': {
      const [a, b, c] = action.meldTiles;
      if (action.tile === c) return ACTION_OFFSET.CHI_LOW;
      if (action.tile === b) return ACTION_OFFSET.CHI_MID;
      if (action.tile === a) return ACTION_OFFSET.CHI_HIGH;
      throw new Error(`Invalid CHI meldTiles ${JSON.stringify(action.meldTiles)} for tile ${action.tile}`);
    }
    case 'PENG':
      return ACTION_OFFSET.PENG;
    case 'MING_GANG':
      return ACTION_OFFSET.MING_GANG;
    case 'HU':
      return ACTION_OFFSET.HU;
    case 'PASS':
      return ACTION_OFFSET.PASS;
  }
}

/**
 * Builds a binary legal action mask of length ACTION_SPACE_SIZE (1.0 = legal, 0.0 = illegal).
 */
export function buildLegalActionMask(legalActions: readonly Action[]): Float32Array {
  const mask = new Float32Array(ACTION_SPACE_SIZE);
  for (const action of legalActions) {
    const idx = actionToIndex(action);
    mask[idx] = 1;
  }
  return mask;
}

/**
 * Encodes a PlayerObservation into a normalized, seat-invariant Float32Array(FEATURE_DIM).
 * Pure ES2022, zero DOM/Node dependencies — identical across training data gen and browser ONNX inference.
 */
export function encodeObservation(obs: PlayerObservation): Float32Array {
  const features = new Float32Array(FEATURE_DIM);
  const myId = obs.observerId;
  const handCounts = countTiles(obs.myHand);
  const visibleCounts = buildVisibleCounts(obs);

  let offset = 0;

  // 1. Own concealed hand thermometer planes (33 x 4 = 132)
  for (let t = 0; t < PLAYABLE_TILE_KINDS; t++) {
    const c = handCounts[t]!;
    features[offset + t] = c >= 1 ? 1 : 0;
    features[offset + PLAYABLE_TILE_KINDS + t] = c >= 2 ? 1 : 0;
    features[offset + PLAYABLE_TILE_KINDS * 2 + t] = c >= 3 ? 1 : 0;
    features[offset + PLAYABLE_TILE_KINDS * 3 + t] = c >= 4 ? 1 : 0;
  }
  offset += PLAYABLE_TILE_KINDS * 4; // 132

  // Helper to accumulate a player's unmasked meld tile counts into features[dest..dest+32]
  const writeMeldCounts = (pid: PlayerId, dest: number): void => {
    const p = obs.players[pid];
    for (const m of p.melds) {
      for (const t of m.tiles) {
        if (t >= 0 && t < PLAYABLE_TILE_KINDS) {
          features[dest + t] = clamp01((features[dest + t] ?? 0) + 0.25);
        }
      }
    }
  };

  // 2. Own melds (33)
  writeMeldCounts(myId, offset);
  offset += PLAYABLE_TILE_KINDS; // 165

  // 3. Relative opponents' melds (3 x 33 = 99)
  for (let rel = 1; rel <= 3; rel++) {
    const pid = ((myId + rel) % 4) as PlayerId;
    writeMeldCounts(pid, offset);
    offset += PLAYABLE_TILE_KINDS;
  } // 264

  // 4. Relative seats' discard rivers (4 x 33 = 132)
  for (let rel = 0; rel < 4; rel++) {
    const pid = ((myId + rel) % 4) as PlayerId;
    for (const t of obs.players[pid].discards) {
      if (t >= 0 && t < PLAYABLE_TILE_KINDS) {
        features[offset + t] = clamp01((features[offset + t] ?? 0) + 0.25);
      }
    }
    offset += PLAYABLE_TILE_KINDS;
  } // 396

  // 5. Global visible tile counts (33)
  for (let t = 0; t < PLAYABLE_TILE_KINDS; t++) {
    features[offset + t] = clamp01(visibleCounts[t]! / 4);
  }
  offset += PLAYABLE_TILE_KINDS; // 429

  // 6. Focus tile one-hot (33)
  const focusTile: TileKind | null =
    obs.phase === 'WAITING_RESPONSE' ? obs.pendingTile : obs.myLastDrawnTile;
  if (focusTile !== null && focusTile >= 0 && focusTile < PLAYABLE_TILE_KINDS) {
    features[offset + focusTile] = 1;
  }
  offset += PLAYABLE_TILE_KINDS; // 462

  // 7. Relative flower counts (4), meld counts (4), hand counts (4)
  for (let rel = 0; rel < 4; rel++) {
    const pid = ((myId + rel) % 4) as PlayerId;
    features[offset + rel] = clamp01(obs.players[pid].flowers.length / 8);
  }
  offset += 4; // 466

  for (let rel = 0; rel < 4; rel++) {
    const pid = ((myId + rel) % 4) as PlayerId;
    features[offset + rel] = clamp01(obs.players[pid].melds.length / 4);
  }
  offset += 4; // 470

  for (let rel = 0; rel < 4; rel++) {
    const pid = ((myId + rel) % 4) as PlayerId;
    features[offset + rel] = clamp01(obs.players[pid].handCount / 14);
  }
  offset += 4; // 474

  // 8. Feed matrix & ChengBao risk (9)
  const threshold = Math.max(1, obs.config.chengBaoThreshold);
  for (let rel = 1; rel <= 3; rel++) {
    const opp = ((myId + rel) % 4) as PlayerId;
    const myFed = obs.feedMatrix[myId][opp]!;
    const oppFed = obs.feedMatrix[opp][myId]!;
    features[offset + (rel - 1)] = clamp01(myFed / threshold);
    features[offset + 3 + (rel - 1)] = clamp01(oppFed / threshold);
    features[offset + 6 + (rel - 1)] = myFed >= threshold - 1 ? 1 : 0;
  }
  offset += 9; // 483

  // 9. Game context scalars (12)
  const me = obs.players[myId];
  const flowerInfo = estimateGuaranteedFlowers(obs);
  const shanten = calculateShantenFromCounts([...handCounts], me.melds.length).shanten;

  features[offset++] = clamp01(obs.remainingWallCount / 92);
  features[offset++] = clamp01(obs.turn / 120);
  features[offset++] = obs.phase === 'WAITING_RESPONSE' ? 1 : 0;
  features[offset++] = obs.pendingTrigger === 'BU_GANG' ? 1 : 0;
  features[offset++] = obs.dealerId === myId ? 1 : 0;
  features[offset++] = clamp01(me.seatWind / 3);
  features[offset++] = clamp01(obs.roundWind / 3);
  features[offset++] = obs.config.allowChi ? 1 : 0;
  features[offset++] = clamp01(flowerInfo.total / 10);
  features[offset++] =
    flowerInfo.isMenQing || flowerInfo.total >= obs.config.scoring.minDianPaoFlowers ? 1 : 0;
  features[offset++] = flowerInfo.isMenQing ? 1 : 0;
  features[offset++] = clamp01((shanten + 1) / 9);

  return features;
}

/**
 * Selects the highest-logit legal action from raw policy logits (length ACTION_SPACE_SIZE).
 * Guarantees that only an action present in `legalActions` can ever be returned.
 */
export function selectBestLegalAction(
  logits: ArrayLike<number>,
  legalActions: readonly Action[],
): Action {
  if (legalActions.length === 0) {
    throw new Error('selectBestLegalAction received empty legalActions');
  }
  if (legalActions.length === 1) {
    return legalActions[0]!;
  }

  let bestAction = legalActions[0]!;
  let bestScore = -Infinity;

  for (const action of legalActions) {
    const idx = actionToIndex(action);
    const val = logits[idx] ?? -Infinity;
    if (Number.isFinite(val) && val > bestScore) {
      bestScore = val;
      bestAction = action;
    }
  }

  return bestAction;
}
