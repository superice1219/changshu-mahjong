import {
  evaluateWinningHand,
  meetsWinThreshold,
} from '../core/scoring.js';
import {
  countTiles,
  getTileRank,
  getTileSuit,
  isDragonTile,
  isHonorTile,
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
import type { IAgent } from './agent.js';
import {
  buildVisibleCounts,
  calculateChengBaoPenalty,
  estimateGuaranteedFlowers,
  evaluateDiscard,
  evaluateMeldClaim,
  evaluateSelfKong,
} from './evaluator.js';
import {
  ACTION_SPACE_SIZE,
  actionToIndex,
  buildLegalActionMask,
  encodeObservation,
} from './features.js';
import { OnnxAgent, type OnnxInferenceSession } from './onnx-agent.js';
import { RuleBasedAgent } from './rule-based-agent.js';
import { calculateShantenFromCounts, calculateUkeire } from './shanten.js';

export type AiDifficulty = 'casual' | 'normal' | 'hard' | 'master';

export const AI_DIFFICULTY_LABELS: Record<AiDifficulty, string> = {
  casual: '入门',
  normal: '普通',
  hard: '困难',
  master: '大师',
};

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Configurable Casual / Normal AI Agent:
 * - `casual` (入门): basic shanten only, ignores defense/chengbao, frequent noisy choices & sloppy melds.
 * - `normal` (普通): shanten + partial ukeire & threshold awareness, light defense, occasional suboptimal discard.
 */
export class TieredRuleAgent implements IAgent {
  public readonly name: string;
  public readonly difficulty: 'casual' | 'normal';
  private readonly rng: () => number;

  public constructor(
    difficulty: 'casual' | 'normal',
    name?: string,
    seed = 20260401,
  ) {
    this.difficulty = difficulty;
    this.name = name ?? (difficulty === 'casual' ? 'CasualAI' : 'NormalAI');
    this.rng = createRng(seed);
  }

  public chooseAction(obs: PlayerObservation, legalActions: Action[]): Action {
    if (legalActions.length === 0) {
      throw new Error(`${this.name}: received empty legalActions`);
    }
    if (legalActions.length === 1) {
      return legalActions[0]!;
    }

    // Always take HU when available
    const hu = legalActions.find((a) => a.type === 'HU');
    if (hu) return hu;

    const visibleCounts = buildVisibleCounts(obs);
    const isCasual = this.difficulty === 'casual';

    // Response phase (CHI / PENG / MING_GANG / PASS)
    const passAction = legalActions.find((a) => a.type === 'PASS');
    if (passAction) {
      if (isCasual) {
        // Casual AI loves clicking PENG/CHI even when suboptimal, or misses good claims
        const claims = legalActions.filter(
          (a): a is Extract<Action, { type: 'CHI' | 'PENG' | 'MING_GANG' }> =>
            a.type === 'CHI' || a.type === 'PENG' || a.type === 'MING_GANG',
        );
        if (claims.length > 0 && this.rng() < 0.45) {
          return claims[Math.floor(this.rng() * claims.length)]!;
        }
        return passAction;
      }

      // Normal AI: uses evaluateMeldClaim with noise
      let bestClaim: Action = passAction;
      let bestScore = 0;
      for (const action of legalActions) {
        if (action.type === 'CHI' || action.type === 'PENG' || action.type === 'MING_GANG') {
          const raw = evaluateMeldClaim(obs, action, visibleCounts);
          const noisy = raw + (this.rng() - 0.5) * 260;
          if (noisy > bestScore) {
            bestScore = noisy;
            bestClaim = action;
          }
        }
      }
      return bestClaim;
    }

    // Self-kong phase
    for (const action of legalActions) {
      if (action.type === 'AN_GANG' || action.type === 'BU_GANG') {
        if (isCasual) {
          if (this.rng() < 0.7) return action;
        } else if (evaluateSelfKong(obs, action)) {
          return action;
        }
      }
    }

    // Discard phase
    const discards = legalActions.filter(
      (a): a is Extract<Action, { type: 'DISCARD' }> => a.type === 'DISCARD',
    );
    if (discards.length === 0) return legalActions[0]!;

    if (isCasual) {
      // Casual AI: mostly looks at raw shanten + heavy noise, ignores ukeire/defense/chengbao
      const me = obs.players[obs.observerId];
      const baseCounts = countTiles(obs.myHand);
      const scored = discards.map((a) => {
        baseCounts[a.tile]! -= 1;
        const sh = calculateShantenFromCounts(
          baseCounts,
          me.melds.length,
          obs.config.allowSevenPairs,
        ).shanten;
        baseCounts[a.tile]! += 1;
        // Heavy jitter so casual AI frequently makes beginner-like mistakes
        const noise = (this.rng() - 0.5) * 1450;
        return { action: a, score: -sh * 1000 + noise };
      });
      scored.sort((x, y) => y.score - x.score);
      // 20% chance to pick 2nd best if available
      if (scored.length >= 2 && this.rng() < 0.22) {
        return scored[1]!.action;
      }
      return scored[0]!.action;
    }

    // Normal AI: uses evaluateDiscard but weakens defense/chengbao & adds moderate noise
    const scored = discards.map((a) => {
      const ev = evaluateDiscard(obs, a.tile, visibleCounts);
      const weakenedScore =
        ev.score -
        ev.safetyBonus * 0.75 +
        ev.chengBaoPenalty * 0.65 +
        (this.rng() - 0.5) * 280;
      return { action: a, score: weakenedScore };
    });
    scored.sort((x, y) => y.score - x.score);
    return scored[0]!.action;
  }
}

interface OpponentThreat {
  id: PlayerId;
  threat: number; // 0..100+
  flushSuit: 'wan' | 'tiao' | 'tong' | null;
  genbutsu: Set<TileKind>;
}

/**
 * Estimates per-opponent offensive threat, potential flush suit, and safe genbutsu tiles.
 */
function analyzeOpponentThreats(
  obs: PlayerObservation,
  visibleCounts: readonly number[],
): OpponentThreat[] {
  const threats: OpponentThreat[] = [];
  const lateBoost =
    obs.remainingWallCount < 20
      ? 28
      : obs.remainingWallCount < 35
        ? 16
        : obs.remainingWallCount < 50
          ? 6
          : 0;

  for (let pid = 0; pid < 4; pid++) {
    if (pid === obs.observerId) continue;
    const p = obs.players[pid]!;
    const genbutsu = new Set<TileKind>(p.discards);

    // Threat score from melds, flowers, wall stage
    let threat = lateBoost;
    if (p.melds.length === 1) threat += 10;
    else if (p.melds.length === 2) threat += 34;
    else if (p.melds.length >= 3) threat += 68;

    threat += Math.min(24, p.flowers.length * 6);

    // Detect if opponent is likely going for 混一色 / 清一色
    let flushSuit: 'wan' | 'tiao' | 'tong' | null = null;
    if (p.melds.length >= 2) {
      const meldSuits = new Set<string>();
      for (const m of p.melds) {
        const t = m.tiles[0]!;
        if (t < 0) continue;
        const suit = getTileSuit(t);
        if (suit === 'wan' || suit === 'tiao' || suit === 'tong') {
          meldSuits.add(suit);
        }
      }
      if (meldSuits.size === 1) {
        const candidate = [...meldSuits][0] as 'wan' | 'tiao' | 'tong';
        // Check if opponent discarded very few tiles of candidate suit compared to other suits
        let candDiscards = 0;
        let otherSuitDiscards = 0;
        for (const d of p.discards) {
          const ds = getTileSuit(d);
          if (ds === candidate) candDiscards++;
          else if (ds === 'wan' || ds === 'tiao' || ds === 'tong') otherSuitDiscards++;
        }
        if (otherSuitDiscards >= 3 && candDiscards <= 1) {
          flushSuit = candidate;
          threat += 22;
        }
      }
    }

    // Extra threat if ChengBao is enabled and we already fed this opponent (threshold - 1) melds
    if (
      obs.config.chengBaoThreshold > 0 &&
      obs.feedMatrix[obs.observerId][pid]! >= obs.config.chengBaoThreshold - 1
    ) {
      threat += 25;
    }

    // Count dead tiles (4th copy already visible) as effectively safe
    for (let t = 0; t < PLAYABLE_TILE_KINDS; t++) {
      if (visibleCounts[t]! >= 4) {
        genbutsu.add(t);
      }
    }

    threats.push({ id: pid as PlayerId, threat, flushSuit, genbutsu });
  }

  return threats;
}

/**
 * Computes danger cost of discarding `tile` against all 3 opponents using:
 * - Genbutsu (现物 / 绝张)
 * - Flush suit reading (读清一色/混一色)
 * - Suji (筋牌 1-4-7 / 2-5-8 / 3-6-9)
 * - Kabe (壁 / 断张: 4 visible copies blocking sequences)
 */
function calculateMasterDanger(
  tile: TileKind,
  threats: readonly OpponentThreat[],
  visibleCounts: readonly number[],
): number {
  let totalDanger = 0;

  for (const opp of threats) {
    if (opp.threat < 22) continue;
    const scale = opp.threat / 45;

    // 100% safe genbutsu for this opponent
    if (opp.genbutsu.has(tile)) {
      totalDanger -= 18 * scale;
      continue;
    }

    let tileRisk = 24;

    if (isHonorTile(tile)) {
      const seen = visibleCounts[tile]!;
      if (seen >= 3) tileRisk = 2; // 4th copy (or 3 seen + ours = 4) -> cannot form triplet, only tanki
      else if (seen === 2) tileRisk = 10;
      else tileRisk = 28; // Live honor (生张字牌) can be dangerous against 对对胡/混一色
    } else if (isSuitedTile(tile)) {
      const rank = getTileRank(tile);
      // Base danger by rank (middle tiles 4-6 have most wait patterns)
      if (rank >= 4 && rank <= 6) tileRisk = 36;
      else if (rank === 3 || rank === 7) tileRisk = 28;
      else if (rank === 2 || rank === 8) tileRisk = 20;
      else tileRisk = 14;

      // Suji (筋牌) reduction: if opponent discarded 4/5/6, corresponding 1/2/3/7/8/9 is safer
      if (rank === 1 && opp.genbutsu.has(tile + 3)) tileRisk *= 0.55;
      else if (rank === 2 && opp.genbutsu.has(tile + 3)) tileRisk *= 0.65;
      else if (rank === 3 && opp.genbutsu.has(tile + 3)) tileRisk *= 0.7;
      else if (rank === 7 && opp.genbutsu.has(tile - 3)) tileRisk *= 0.7;
      else if (rank === 8 && opp.genbutsu.has(tile - 3)) tileRisk *= 0.65;
      else if (rank === 9 && opp.genbutsu.has(tile - 3)) tileRisk *= 0.55;
      else if (
        rank >= 4 &&
        rank <= 6 &&
        opp.genbutsu.has(tile - 3) &&
        opp.genbutsu.has(tile + 3)
      ) {
        tileRisk *= 0.65;
      }

      // Kabe (壁 / 断张): if adjacent tile has 4 visible copies, ryanmen wait is impossible
      if (rank === 1 && visibleCounts[tile + 1]! >= 4) tileRisk *= 0.4;
      else if (rank === 9 && visibleCounts[tile - 1]! >= 4) tileRisk *= 0.4;
      else if (rank === 2 && visibleCounts[tile + 1]! >= 4) tileRisk *= 0.5;
      else if (rank === 8 && visibleCounts[tile - 1]! >= 4) tileRisk *= 0.5;

      // Flush reading: if opponent is clearly building this suit, huge danger!
      if (opp.flushSuit !== null) {
        const suit = getTileSuit(tile);
        if (suit === opp.flushSuit) {
          tileRisk *= 2.4;
        } else {
          tileRisk *= 0.25; // Off-suit is very safe against a flush opponent
        }
      }
    }

    totalDanger += tileRisk * scale;
  }

  return totalDanger;
}

/**
 * Exact Expected-Value (EV) evaluation of a Tenpai hand (3k+1 tiles):
 * Checks every winning tile with Changshu's exact `evaluateWinningHand` and `meetsWinThreshold`.
 */
function evaluateTenpaiEV(
  counts13: readonly number[],
  obs: PlayerObservation,
  visibleCounts: readonly number[],
): {
  ev: number;
  liveWaits: number;
  canDianPaoWaits: number;
  bestFlowers: number;
} {
  const me = obs.players[obs.observerId];
  const concealed13: TileKind[] = [];
  for (let t = 0; t < PLAYABLE_TILE_KINDS; t++) {
    const c = counts13[t]!;
    for (let k = 0; k < c; k++) concealed13.push(t);
  }

  let ev = 0;
  let liveWaits = 0;
  let canDianPaoWaits = 0;
  let bestFlowers = 0;

  const temp = [...counts13];
  for (let waitTile = 0; waitTile < PLAYABLE_TILE_KINDS; waitTile++) {
    const remaining = Math.max(0, 4 - visibleCounts[waitTile]!);
    if (remaining === 0) continue;

    temp[waitTile]! += 1;
    const isWin =
      calculateShantenFromCounts(temp, me.melds.length, obs.config.allowSevenPairs)
        .shanten === -1;
    temp[waitTile]! -= 1;
    if (!isWin) continue;

    const testHand = [...concealed13, waitTile];
    const dpScore = evaluateWinningHand({
      concealedTiles: testHand,
      melds: me.melds,
      flowers: me.flowers,
      winningTile: waitTile,
      winType: 'DIAN_PAO',
      seatWind: me.seatWind,
      roundWind: obs.roundWind,
      isAfterKong: false,
      isLastTile: false,
      allowSevenPairs: obs.config.allowSevenPairs,
      scoring: obs.config.scoring,
    });
    const canDP =
      dpScore !== null && meetsWinThreshold(dpScore, 'DIAN_PAO', obs.config.scoring);

    const zmScore = evaluateWinningHand({
      concealedTiles: testHand,
      melds: me.melds,
      flowers: me.flowers,
      winningTile: waitTile,
      winType: 'ZIMO',
      seatWind: me.seatWind,
      roundWind: obs.roundWind,
      isAfterKong: false,
      isLastTile: false,
      allowSevenPairs: obs.config.allowSevenPairs,
      scoring: obs.config.scoring,
    });
    const canZM =
      zmScore !== null && meetsWinThreshold(zmScore, 'ZIMO', obs.config.scoring);

    liveWaits += remaining;
    if (canDP) {
      canDianPaoWaits += remaining;
      const flowers = dpScore.cappedTotal;
      if (flowers > bestFlowers) bestFlowers = flowers;
      // Can win by both DianPao (3 opponents) and ZiMo (self, +1 flower & 3x payout)
      const zmFlowers = zmScore?.cappedTotal ?? flowers + 1;
      ev += remaining * (flowers * 1.15 + zmFlowers * 0.75);
    } else if (canZM) {
      const zmFlowers = zmScore.cappedTotal;
      if (zmFlowers > bestFlowers) bestFlowers = zmFlowers;
      // ZiMo-only: roughly 1/3 the win probability of DianPao+ZiMo, but 3x payout on self-draw
      ev += remaining * (zmFlowers * 0.55);
    } else {
      // Cannot even ZiMo yet (needs a flower replacement draw -> 杠上开花)
      ev += remaining * 0.4;
    }
  }

  return { ev, liveWaits, canDianPaoWaits, bestFlowers };
}

/**
 * 1-Shanten Good-Shape (好形改良) lookahead:
 * For each tile that advances 1-shanten -> tenpai, estimates the best resulting tenpai wait count.
 */
function evaluateOneShantenQuality(
  counts13: number[],
  meldCount: number,
  visibleCounts: readonly number[],
  allowSevenPairs: boolean,
): number {
  const ukeireInfo = calculateUkeire(counts13, meldCount, visibleCounts, allowSevenPairs);
  if (ukeireInfo.shanten !== 1 || ukeireInfo.effectiveTiles.length === 0) {
    return 0;
  }

  let qualitySum = 0;
  const temp = [...counts13];

  // Sample up to top 10 effective draws to keep latency < 3ms
  const draws = ukeireInfo.effectiveTiles.slice(0, 10);
  for (const drawTile of draws) {
    const drawRem = Math.max(0, 4 - visibleCounts[drawTile]!);
    if (drawRem === 0) continue;

    temp[drawTile]! += 1;
    let bestTenpaiUkeire = 0;
    for (let disc = 0; disc < PLAYABLE_TILE_KINDS; disc++) {
      if (temp[disc]! <= 0 || disc === drawTile) continue;
      temp[disc]! -= 1;
      const sh = calculateShantenFromCounts(temp, meldCount, allowSevenPairs).shanten;
      if (sh === 0) {
        const uk = calculateUkeire(temp, meldCount, visibleCounts, allowSevenPairs).ukeire;
        if (uk > bestTenpaiUkeire) bestTenpaiUkeire = uk;
      }
      temp[disc]! += 1;
    }
    temp[drawTile]! -= 1;

    // Weight by draw availability * resulting tenpai width (capped at 10)
    qualitySum += drawRem * Math.min(10, bestTenpaiUkeire);
  }

  return qualitySum;
}

export interface MasterAgentOptions {
  name?: string;
  /** Optional ONNX session loader to fuse neural policy priors into Master search. */
  loadSession?: () => Promise<OnnxInferenceSession | null>;
  /** Direct pre-loaded ONNX session. */
  session?: OnnxInferenceSession | null;
  /** Weight of ONNX softmax probability bonus (default 140). */
  onnxPriorWeight?: number;
}

/**
 * Master-level Changshu Mahjong AI (`大师`):
 * 1. Exact Tenpai Expected-Value (EV) scoring using Changshu's 两花自摸三花冲 & exact flower scoring
 * 2. 1-Shanten good-shape (好形) 2-ply lookahead
 * 3. Opponent threat reading (exposed melds, flowers, flush detection) + Genbutsu/Suji/Kabe defense
 * 4. Dynamic Push/Fold (攻防切换) when behind against high-threat opponents
 * 5. Anti-ChengBao (防承包) & Anti-QiangGang (防抢杠包赔三家)
 * 6. Optional hybrid fusion with ONNX Policy neural network priors
 */
export class MasterAgent implements IAgent {
  public readonly name: string;
  private readonly loadSession?: () => Promise<OnnxInferenceSession | null>;
  private readonly onnxPriorWeight: number;
  private session: OnnxInferenceSession | null;
  private loadAttempted = false;
  private loadPromise: Promise<OnnxInferenceSession | null> | null = null;

  public constructor(options: MasterAgentOptions = {}) {
    this.name = options.name ?? 'MasterAI';
    this.loadSession = options.loadSession;
    this.session = options.session ?? null;
    this.loadAttempted = options.session !== undefined;
    this.onnxPriorWeight = options.onnxPriorWeight ?? 140;
  }

  public isModelReady(): boolean {
    return this.session !== null;
  }

  public async warmup(): Promise<boolean> {
    const sess = await this.ensureSession();
    return sess !== null;
  }

  private async ensureSession(): Promise<OnnxInferenceSession | null> {
    if (this.session) return this.session;
    if (this.loadAttempted || !this.loadSession) return null;

    if (!this.loadPromise) {
      this.loadPromise = this.loadSession()
        .then((s) => {
          this.session = s;
          this.loadAttempted = true;
          return s;
        })
        .catch(() => {
          this.session = null;
          this.loadAttempted = true;
          return null;
        });
    }
    return this.loadPromise;
  }

  private async getOnnxProbs(
    obs: PlayerObservation,
    legalActions: Action[],
  ): Promise<Float32Array | null> {
    const session = await this.ensureSession();
    if (!session) return null;
    try {
      const features = encodeObservation(obs);
      const mask = buildLegalActionMask(legalActions);
      const logits = await session.runPolicy(features, mask);
      if (logits.length < ACTION_SPACE_SIZE) return null;

      // Softmax over legal actions only
      let maxLogit = -Infinity;
      for (const a of legalActions) {
        const idx = actionToIndex(a);
        if (idx >= 0 && logits[idx]! > maxLogit) {
          maxLogit = logits[idx]!;
        }
      }
      const probs = new Float32Array(ACTION_SPACE_SIZE);
      let sum = 0;
      for (const a of legalActions) {
        const idx = actionToIndex(a);
        if (idx >= 0) {
          const e = Math.exp(Math.max(-20, logits[idx]! - maxLogit));
          probs[idx] = e;
          sum += e;
        }
      }
      if (sum > 0) {
        for (let i = 0; i < ACTION_SPACE_SIZE; i++) {
          probs[i]! /= sum;
        }
      }
      return probs;
    } catch {
      return null;
    }
  }

  public async chooseAction(obs: PlayerObservation, legalActions: Action[]): Promise<Action> {
    if (legalActions.length === 0) {
      throw new Error(`${this.name}: received empty legalActions`);
    }
    if (legalActions.length === 1) {
      return legalActions[0]!;
    }

    // 1. Always take HU immediately
    const hu = legalActions.find((a) => a.type === 'HU');
    if (hu) return hu;

    const visibleCounts = buildVisibleCounts(obs);
    const threats = analyzeOpponentThreats(obs, visibleCounts);
    const maxThreat = threats.reduce((m, t) => Math.max(m, t.threat), 0);
    const onnxProbs = await this.getOnnxProbs(obs, legalActions);

    // 2. Response phase (CHI / PENG / MING_GANG / PASS)
    const passAction = legalActions.find((a) => a.type === 'PASS');
    if (passAction) {
      return this.chooseResponseAction(obs, legalActions, passAction, visibleCounts, threats, onnxProbs);
    }

    // 3. Playing phase: AN_GANG / BU_GANG with anti-QiangGang awareness
    for (const action of legalActions) {
      if (action.type === 'AN_GANG' || action.type === 'BU_GANG') {
        if (this.shouldMasterSelfKong(obs, action, maxThreat)) {
          return action;
        }
      }
    }

    // 4. Playing phase: Master Discard Evaluation (EV + Lookahead + Defense + Push/Fold + ONNX)
    return this.chooseMasterDiscard(obs, legalActions, visibleCounts, threats, maxThreat, onnxProbs);
  }

  private shouldMasterSelfKong(
    obs: PlayerObservation,
    action: Extract<Action, { type: 'AN_GANG' | 'BU_GANG' }>,
    maxThreat: number,
  ): boolean {
    if (!evaluateSelfKong(obs, action)) return false;
    // Avoid BU_GANG when an opponent is strongly threatening (prevents 抢杠包赔三家!)
    if (action.type === 'BU_GANG' && maxThreat >= 52 && obs.remainingWallCount < 42) {
      return false;
    }
    return true;
  }

  private chooseResponseAction(
    obs: PlayerObservation,
    legalActions: Action[],
    passAction: Action,
    visibleCounts: readonly number[],
    threats: readonly OpponentThreat[],
    onnxProbs: Float32Array | null,
  ): Action {
    const me = obs.players[obs.observerId];
    const countsBefore = countTiles(obs.myHand);
    const shantenBefore = calculateShantenFromCounts(
      countsBefore,
      me.melds.length,
      obs.config.allowSevenPairs,
    ).shanten;

    const passIdx = actionToIndex(passAction);
    const passPrior = onnxProbs && passIdx >= 0 ? onnxProbs[passIdx]! * this.onnxPriorWeight : 0;
    let bestAction: Action = passAction;
    let bestScore = passPrior;

    const flowerInfo = estimateGuaranteedFlowers(obs);

    for (const action of legalActions) {
      if (action.type !== 'CHI' && action.type !== 'PENG' && action.type !== 'MING_GANG') {
        continue;
      }

      let score = evaluateMeldClaim(obs, action, visibleCounts);

      // Master refinement: compute exact post-claim best shanten, ukeire, and Tenpai EV
      if (action.type === 'CHI' || action.type === 'PENG') {
        const after = [...countsBefore];
        if (action.type === 'PENG') {
          after[action.tile]! -= 2;
        } else {
          let skipped = false;
          for (const t of action.meldTiles) {
            if (t === action.tile && !skipped) {
              skipped = true;
              continue;
            }
            after[t]! -= 1;
          }
        }

        let bestPostShanten = 99;
        let bestPostUkeire = 0;
        let bestPostTenpaiEV = -1;
        let minPostDanger = Infinity;

        for (let d = 0; d < PLAYABLE_TILE_KINDS; d++) {
          if (after[d]! <= 0) continue;
          after[d]! -= 1;
          const sh = calculateShantenFromCounts(
            after,
            me.melds.length + 1,
            obs.config.allowSevenPairs,
          ).shanten;
          if (sh < bestPostShanten) {
            bestPostShanten = sh;
            bestPostUkeire = 0;
          }
          if (sh === 0) {
            const tenpai = evaluateTenpaiEV(after, obs, visibleCounts);
            if (tenpai.ev > bestPostTenpaiEV) {
              bestPostTenpaiEV = tenpai.ev;
            }
            const danger =
              calculateMasterDanger(d, threats, visibleCounts) +
              calculateChengBaoPenalty(obs, d, visibleCounts);
            if (danger < minPostDanger) minPostDanger = danger;
          } else if (sh === bestPostShanten) {
            const uk = calculateUkeire(
              after,
              me.melds.length + 1,
              visibleCounts,
              obs.config.allowSevenPairs,
            ).ukeire;
            if (uk > bestPostUkeire) bestPostUkeire = uk;
          }
          after[d]! += 1;
        }

        // If we already have >= minDianPaoFlowers (3+ flowers), we don't need MenQing to win by DianPao!
        // Accelerate aggressively into 1-shanten (with good ukeire) or Tenpai.
        if (
          flowerInfo.withoutMenQing >= obs.config.scoring.minDianPaoFlowers &&
          bestPostShanten < shantenBefore
        ) {
          if (bestPostShanten === 0 && bestPostTenpaiEV >= 4) {
            score += 240;
          } else if (bestPostShanten === 1 && bestPostUkeire >= 12) {
            score += 260;
          } else if (bestPostShanten <= 2 && action.type === 'PENG' && bestPostUkeire >= 14) {
            score += 120;
          }
        }

        if (bestPostTenpaiEV >= 0) {
          if (bestPostTenpaiEV < 1.5) {
            score -= 260;
          } else {
            score += Math.min(340, bestPostTenpaiEV * 12);
          }
          if (minPostDanger > 500) {
            score -= 400; // Don't claim if every resulting discard feeds ChengBao!
          }
        }
      }

      // If we are already Tenpai (shantenBefore === 0), avoid breaking a good tenpai for minor claims
      if (shantenBefore === 0 && action.type !== 'MING_GANG') {
        score -= 260;
      }

      // Add ONNX policy prior
      const idx = actionToIndex(action);
      if (onnxProbs && idx >= 0) {
        score += onnxProbs[idx]! * this.onnxPriorWeight;
      }

      if (score > bestScore) {
        bestScore = score;
        bestAction = action;
      }
    }

    return bestAction;
  }

  private chooseMasterDiscard(
    obs: PlayerObservation,
    legalActions: Action[],
    visibleCounts: readonly number[],
    threats: readonly OpponentThreat[],
    maxThreat: number,
    onnxProbs: Float32Array | null,
  ): Action {
    const me = obs.players[obs.observerId];
    const baseCounts = countTiles(obs.myHand);
    const flowerInfo = estimateGuaranteedFlowers(obs);

    // Compute minimum achievable shanten across all legal discards to decide Push vs Fold
    let minShanten = 99;
    const candidates: Array<{
      action: Extract<Action, { type: 'DISCARD' }>;
      baseEval: ReturnType<typeof evaluateDiscard>;
      countsAfter: number[];
    }> = [];

    for (const action of legalActions) {
      if (action.type !== 'DISCARD') continue;
      const baseEval = evaluateDiscard(obs, action.tile, visibleCounts);
      const countsAfter = [...baseCounts];
      countsAfter[action.tile]! -= 1;
      if (baseEval.shanten < minShanten) {
        minShanten = baseEval.shanten;
      }
      candidates.push({ action, baseEval, countsAfter });
    }

    if (candidates.length === 0) return legalActions[0]!;

    // Dynamic Push/Fold (攻防切换):
    // In Changshu Mahjong, ZiMo pays 3x while DianPao pays 1x, so only full-fold in true late-game
    // when far from winning against a high-threat (2-3 meld + flush/flower) opponent.
    const shouldFold =
      (minShanten >= 2 && maxThreat >= 64 && obs.remainingWallCount < 20) ||
      (minShanten >= 3 && maxThreat >= 48 && obs.remainingWallCount < 26);
    const defenseWeight = shouldFold
      ? 16.0
      : minShanten === 0
        ? 0.35
        : minShanten === 1
          ? 0.55
          : 0.85;

    let bestAction: Action = candidates[0]!.action;
    let bestScore = -Infinity;

    for (const c of candidates) {
      const { action, baseEval, countsAfter } = c;
      // Start from base offensive score (replace basic safetyBonus with Master danger model)
      let score = baseEval.score - baseEval.safetyBonus;

      // 1. Exact Tenpai EV (replaces coarse ukeire*36 when tenpai, strictly preserves shanten hierarchy)
      if (baseEval.shanten === 0) {
        const tenpai = evaluateTenpaiEV(countsAfter, obs, visibleCounts);
        score -= baseEval.ukeire * 36;
        const tenpaiBonus = Math.min(
          650,
          tenpai.ev * 14 + tenpai.canDianPaoWaits * 32 + tenpai.liveWaits * 12,
        );
        score += tenpaiBonus;
        if (tenpai.liveWaits === 0) {
          score -= 420;
        }
      } else if (baseEval.shanten === 1 && !shouldFold) {
        // 2. 1-Shanten good-shape lookahead (capped well below 1000 so it NEVER downgrades Tenpai!)
        const quality = evaluateOneShantenQuality(
          countsAfter,
          me.melds.length,
          visibleCounts,
          obs.config.allowSevenPairs,
        );
        score += Math.min(220, quality * 1.4);
      }

      // 3. Value-honor / MenQing threshold polish for Changshu's 两花自摸三花冲
      if (
        !flowerInfo.isMenQing &&
        flowerInfo.withoutMenQing < obs.config.scoring.minDianPaoFlowers
      ) {
        if (
          (isDragonTile(action.tile) || isWindTile(action.tile)) &&
          baseCounts[action.tile]! >= 2
        ) {
          score -= 75;
        }
      }

      // 4. Master Danger & Anti-ChengBao
      const danger = calculateMasterDanger(action.tile, threats, visibleCounts);
      score -= danger * defenseWeight;

      // 5. Optional ONNX neural policy prior (gentle tie-breaker, never overrides shanten/safety)
      if (onnxProbs && !shouldFold) {
        const idx = actionToIndex(action);
        if (idx >= 0) {
          score += onnxProbs[idx]! * this.onnxPriorWeight;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestAction = action;
      }
    }

    return bestAction;
  }
}

export interface CreateAiAgentOptions {
  name?: string;
  seed?: number;
  useOnnx?: boolean;
  loadSession?: () => Promise<OnnxInferenceSession | null>;
  session?: OnnxInferenceSession | null;
}

/**
 * Unified factory for the 4 AI difficulty tiers:
 * - `casual` (入门): TieredRuleAgent('casual')
 * - `normal` (普通): TieredRuleAgent('normal')
 * - `hard`   (困难): OnnxAgent (when useOnnx) or RuleBasedAgent
 * - `master` (大师): MasterAgent (with optional ONNX prior fusion)
 */
export function createAiAgent(
  difficulty: AiDifficulty,
  options: CreateAiAgentOptions = {},
): IAgent {
  const label = options.name ?? `${AI_DIFFICULTY_LABELS[difficulty]}-AI`;
  switch (difficulty) {
    case 'casual':
      return new TieredRuleAgent('casual', label, options.seed ?? 1001);
    case 'normal':
      return new TieredRuleAgent('normal', label, options.seed ?? 2002);
    case 'hard':
      if (options.useOnnx && (options.loadSession || options.session !== undefined)) {
        return new OnnxAgent({
          name: label,
          loadSession: options.loadSession,
          session: options.session,
          fallbackAgent: new RuleBasedAgent(`${label}-Rule`),
        });
      }
      return new RuleBasedAgent(label);
    case 'master':
      return new MasterAgent({
        name: label,
        loadSession: options.useOnnx ? options.loadSession : undefined,
        session: options.useOnnx ? options.session : undefined,
      });
  }
}
