import type {
  Action,
  GameResult,
  PlayerId,
  PlayerObservation,
} from '../core/types.js';

export interface StepLogRecord {
  gameId: string;
  stepIndex: number;
  playerId: PlayerId;
  observation: PlayerObservation;
  action: Action;
  final_score: number;
  isDraw: boolean;
}

interface PendingStep {
  stepIndex: number;
  playerId: PlayerId;
  observation: PlayerObservation;
  action: Action;
}

export interface GameLoggerOptions {
  /** Optional filter: only record steps taken by specific player IDs (defaults to all 4 players). */
  recordPlayers?: readonly PlayerId[];
  /** Optional streaming callback invoked for each finalized JSONL line when a game ends. */
  onLine?: (jsonlLine: string, record: StepLogRecord) => void;
  /** Whether to retain finalized records in memory (default true; set false when streaming large datasets). */
  keepInMemory?: boolean;
}

/**
 * Pure-TS JSONL trajectory logger for supervised learning / RL data collection.
 * Buffers per-game (observation, action) tuples and backfills `final_score` on game completion.
 */
export class GameLogger {
  private readonly recordPlayers: Set<PlayerId> | null;
  private readonly onLine?: (jsonlLine: string, record: StepLogRecord) => void;
  private readonly keepInMemory: boolean;
  private pendingSteps: PendingStep[] = [];
  private records: StepLogRecord[] = [];
  private currentGameId = 'game-0';

  public constructor(options: GameLoggerOptions = {}) {
    this.recordPlayers = options.recordPlayers ? new Set(options.recordPlayers) : null;
    this.onLine = options.onLine;
    this.keepInMemory = options.keepInMemory ?? true;
  }

  public startGame(gameId: string | number): void {
    this.currentGameId = String(gameId);
    this.pendingSteps = [];
  }

  public recordStep(
    stepIndex: number,
    playerId: PlayerId,
    observation: PlayerObservation,
    action: Action,
  ): void {
    if (this.recordPlayers && !this.recordPlayers.has(playerId)) {
      return;
    }
    this.pendingSteps.push({
      stepIndex,
      playerId,
      observation,
      action,
    });
  }

  public finishGame(result: GameResult): StepLogRecord[] {
    const finalized: StepLogRecord[] = [];

    for (const step of this.pendingSteps) {
      const record: StepLogRecord = {
        gameId: this.currentGameId,
        stepIndex: step.stepIndex,
        playerId: step.playerId,
        observation: step.observation,
        action: step.action,
        final_score: result.scoreDeltas[step.playerId],
        isDraw: result.isDraw,
      };
      finalized.push(record);

      if (this.keepInMemory) {
        this.records.push(record);
      }
      if (this.onLine) {
        this.onLine(JSON.stringify(record), record);
      }
    }

    this.pendingSteps = [];
    return finalized;
  }

  public getRecords(): readonly StepLogRecord[] {
    return this.records;
  }

  public toJsonl(): string {
    return this.records.map((r) => JSON.stringify(r)).join('\n');
  }

  public clear(): void {
    this.pendingSteps = [];
    this.records = [];
  }
}
