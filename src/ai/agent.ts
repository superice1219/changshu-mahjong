import type { Action, PlayerObservation } from '../core/types.js';

/**
 * Unified decision-making interface for all agents:
 * - Synchronous return: heuristic / rule-based AI (Phase 2) & RandomAgent
 * - Asynchronous return: ONNX neural network inference (Phase 4) or remote/human players
 */
export interface IAgent {
  readonly name: string;
  chooseAction(obs: PlayerObservation, legalActions: Action[]): Promise<Action> | Action;
}
