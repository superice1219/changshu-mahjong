import { GameEngine } from '../core/engine.js';
import type { GameResult, PartialGameConfig, PlayerId } from '../core/types.js';
import type { IAgent } from './agent.js';
import type { GameLogger } from './logger.js';

export interface MatchRunResult {
  result: GameResult;
  steps: number;
  turns: number;
  remainingWallCount: number;
}

export interface RunMatchOptions {
  maxSteps?: number;
  logger?: GameLogger;
  gameId?: string | number;
}

/**
 * Runs a complete 4-player match to completion using the provided IAgent instances.
 * Supports both synchronous and asynchronous agents, and optional JSONL trajectory logging.
 */
export async function runMatch(
  agents: readonly [IAgent, IAgent, IAgent, IAgent],
  config: PartialGameConfig = {},
  maxStepsOrOptions: number | RunMatchOptions = 2000,
): Promise<MatchRunResult> {
  const options: RunMatchOptions =
    typeof maxStepsOrOptions === 'number'
      ? { maxSteps: maxStepsOrOptions }
      : maxStepsOrOptions;

  const maxSteps = options.maxSteps ?? 2000;
  const logger = options.logger;

  const engine = GameEngine.createGame(config);
  logger?.startGame(options.gameId ?? config.seed ?? 0);

  let steps = 0;

  while (!engine.isFinished()) {
    if (steps >= maxSteps) {
      throw new Error(`Match exceeded maxSteps (${maxSteps}) — possible infinite loop`);
    }

    const activePlayers = engine.getActivePlayers();
    if (activePlayers.length === 0) {
      throw new Error('Engine is not finished but has no active players');
    }

    const pid: PlayerId = activePlayers[0]!;
    const obs = engine.getObservation(pid);
    const legalActions = engine.getLegalActions(pid);
    if (legalActions.length === 0) {
      throw new Error(`Active player ${pid} has no legal actions`);
    }

    const action = await agents[pid].chooseAction(obs, legalActions);
    logger?.recordStep(steps, pid, obs, action);
    engine.step(action);
    steps += 1;
  }

  const finalState = engine.getState();
  const result = engine.getResult();
  if (!result) {
    throw new Error('Finished engine has null result');
  }

  logger?.finishGame(result);

  return {
    result,
    steps,
    turns: finalState.turn,
    remainingWallCount: finalState.wall.length,
  };
}
