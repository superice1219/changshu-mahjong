import type { Action, PlayerObservation } from '../core/types.js';
import type { IAgent } from './agent.js';
import {
  buildVisibleCounts,
  evaluateDiscard,
  evaluateMeldClaim,
  evaluateSelfKong,
} from './evaluator.js';

/**
 * Heuristic Rule-Based AI for Changshu Mahjong:
 * - Fast Shanten + Ukeire (effective tiles) optimization
 * - Pattern affinity (混一色 / 清一色 / 对对胡 / 七对)
 * - Minimum flower threshold (起胡门槛) awareness
 * - Smart CHI / PENG / GANG decisions
 * - Safe-tile defense & Anti-ChengBao (防承包) avoidance
 */
export class RuleBasedAgent implements IAgent {
  public readonly name: string;

  public constructor(name = 'RuleBasedAgent') {
    this.name = name;
  }

  public chooseAction(obs: PlayerObservation, legalActions: Action[]): Action {
    if (legalActions.length === 0) {
      throw new Error(`${this.name}: received empty legalActions`);
    }
    if (legalActions.length === 1) {
      return legalActions[0]!;
    }

    // 1. Always take HU if available
    const huAction = legalActions.find((a) => a.type === 'HU');
    if (huAction) {
      return huAction;
    }

    const visibleCounts = buildVisibleCounts(obs);

    // 2. Response phase (CHI / PENG / MING_GANG / PASS)
    const passAction = legalActions.find((a) => a.type === 'PASS');
    if (passAction) {
      let bestClaim: Action = passAction;
      let bestScore = 0; // PASS baseline = 0

      for (const action of legalActions) {
        if (
          action.type === 'CHI' ||
          action.type === 'PENG' ||
          action.type === 'MING_GANG'
        ) {
          const claimScore = evaluateMeldClaim(obs, action, visibleCounts);
          if (claimScore > bestScore) {
            bestScore = claimScore;
            bestClaim = action;
          }
        }
      }

      return bestClaim;
    }

    // 3. Playing phase: check AN_GANG / BU_GANG first
    for (const action of legalActions) {
      if (action.type === 'AN_GANG' || action.type === 'BU_GANG') {
        if (evaluateSelfKong(obs, action)) {
          return action;
        }
      }
    }

    // 4. Playing phase: choose highest-scoring DISCARD
    let bestDiscard: Action | null = null;
    let bestDiscardScore = -Infinity;

    for (const action of legalActions) {
      if (action.type !== 'DISCARD') continue;
      const evalResult = evaluateDiscard(obs, action.tile, visibleCounts);
      if (evalResult.score > bestDiscardScore) {
        bestDiscardScore = evalResult.score;
        bestDiscard = action;
      }
    }

    return bestDiscard ?? legalActions[0]!;
  }
}
