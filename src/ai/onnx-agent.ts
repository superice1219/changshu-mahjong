import type { Action, PlayerObservation } from '../core/types.js';
import type { IAgent } from './agent.js';
import {
  ACTION_SPACE_SIZE,
  buildLegalActionMask,
  encodeObservation,
  selectBestLegalAction,
} from './features.js';
import { RuleBasedAgent } from './rule-based-agent.js';

/**
 * Runtime-agnostic ONNX inference session interface.
 * Keeps `src/ai/` 100% pure ES2022 while supporting:
 * - `onnxruntime-web` in browser & Capacitor mobile builds
 * - `onnxruntime-node` in Node.js benchmarks
 * - Mock sessions in Vitest unit tests
 */
export interface OnnxInferenceSession {
  runPolicy(
    features: Float32Array,
    legalMask: Float32Array,
  ): Promise<Float32Array> | Float32Array;
}

export interface OnnxAgentOptions {
  name?: string;
  /** Optional session loader invoked lazily on first turn if session is not passed directly. */
  loadSession?: () => Promise<OnnxInferenceSession | null>;
  /** Direct pre-loaded session (useful for tests or pre-warmed browser startup). */
  session?: OnnxInferenceSession | null;
  /** Fallback agent used automatically if no ONNX model is available or inference fails. */
  fallbackAgent?: IAgent;
  /** Always take HU immediately without needing neural inference (default true). */
  autoHu?: boolean;
}

/**
 * Neural Network AI Agent backed by ONNX inference, with seamless fallback to RuleBasedAgent.
 */
export class OnnxAgent implements IAgent {
  public readonly name: string;
  private readonly fallback: IAgent;
  private readonly loadSession?: () => Promise<OnnxInferenceSession | null>;
  private readonly autoHu: boolean;

  private session: OnnxInferenceSession | null;
  private loadAttempted = false;
  private loadPromise: Promise<OnnxInferenceSession | null> | null = null;

  public constructor(options: OnnxAgentOptions = {}) {
    this.name = options.name ?? 'OnnxAgent';
    this.fallback = options.fallbackAgent ?? new RuleBasedAgent(`${this.name}-Fallback`);
    this.loadSession = options.loadSession;
    this.session = options.session ?? null;
    this.loadAttempted = options.session !== undefined;
    this.autoHu = options.autoHu ?? true;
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

  public async chooseAction(obs: PlayerObservation, legalActions: Action[]): Promise<Action> {
    if (legalActions.length === 0) {
      throw new Error(`${this.name}: received empty legalActions`);
    }
    if (legalActions.length === 1) {
      return legalActions[0]!;
    }

    if (this.autoHu) {
      const hu = legalActions.find((a) => a.type === 'HU');
      if (hu) return hu;
    }

    const session = await this.ensureSession();
    if (!session) {
      return this.fallback.chooseAction(obs, legalActions);
    }

    try {
      const features = encodeObservation(obs);
      const legalMask = buildLegalActionMask(legalActions);
      const logits = await session.runPolicy(features, legalMask);
      if (logits.length < ACTION_SPACE_SIZE) {
        return this.fallback.chooseAction(obs, legalActions);
      }
      return selectBestLegalAction(logits, legalActions);
    } catch {
      return this.fallback.chooseAction(obs, legalActions);
    }
  }
}
