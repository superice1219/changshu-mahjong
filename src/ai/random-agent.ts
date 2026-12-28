import { createSeededRng, type SeededRng } from '../core/rng.js';
import type { Action, PlayerObservation } from '../core/types.js';
import type { IAgent } from './agent.js';

/**
 * Seeded random legal-action agent used as an initial test stub and stress-test baseline.
 */
export class RandomAgent implements IAgent {
  public readonly name: string;
  private readonly rng: SeededRng;

  public constructor(seed = 1, name = 'RandomAgent') {
    this.name = name;
    this.rng = createSeededRng(seed);
  }

  public chooseAction(_obs: PlayerObservation, legalActions: Action[]): Action {
    if (legalActions.length === 0) {
      throw new Error(`${this.name}: received empty legalActions`);
    }
    const idx = this.rng.nextInt(legalActions.length);
    return legalActions[idx]!;
  }
}
