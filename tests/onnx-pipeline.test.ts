import { describe, expect, it } from 'vitest';
import {
  ACTION_OFFSET,
  ACTION_SPACE_SIZE,
  actionToIndex,
  buildLegalActionMask,
  encodeObservation,
  FEATURE_DIM,
  OnnxAgent,
  runMatch,
  selectBestLegalAction,
  type OnnxInferenceSession,
} from '../src/ai/index.js';
import { GameEngine, TILE, type Action } from '../src/core/index.js';

describe('Neural AI Feature Encoder & Action Space', () => {
  it('encodes observations into normalized [0, 1] tensors of exact FEATURE_DIM with no NaN', () => {
    const engine = GameEngine.createGame({ seed: 2026 });
    for (const pid of [0, 1, 2, 3] as const) {
      const obs = engine.getObservation(pid);
      const feat = encodeObservation(obs);

      expect(feat).toBeInstanceOf(Float32Array);
      expect(feat.length).toBe(FEATURE_DIM);

      for (let i = 0; i < feat.length; i++) {
        const v = feat[i]!;
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });

  it('maps every action type to a unique index and masks illegal logits', () => {
    const sampleActions: Action[] = [
      { type: 'DISCARD', playerId: 0, tile: TILE.W1 },
      { type: 'DISCARD', playerId: 0, tile: TILE.FA },
      { type: 'AN_GANG', playerId: 0, tile: TILE.T5 },
      { type: 'BU_GANG', playerId: 0, tile: TILE.B9 },
      { type: 'CHI', playerId: 0, tile: TILE.W5, meldTiles: [TILE.W3, TILE.W4, TILE.W5] },
      { type: 'CHI', playerId: 0, tile: TILE.W5, meldTiles: [TILE.W4, TILE.W5, TILE.W6] },
      { type: 'CHI', playerId: 0, tile: TILE.W5, meldTiles: [TILE.W5, TILE.W6, TILE.W7] },
      { type: 'PENG', playerId: 0, tile: TILE.W5 },
      { type: 'MING_GANG', playerId: 0, tile: TILE.W5 },
      { type: 'HU', playerId: 0, tile: TILE.W5, winType: 'DIAN_PAO' },
      { type: 'PASS', playerId: 0 },
    ];

    const indices = sampleActions.map(actionToIndex);
    expect(new Set(indices).size).toBe(sampleActions.length);
    for (const idx of indices) {
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(ACTION_SPACE_SIZE);
    }

    const mask = buildLegalActionMask([sampleActions[0]!, sampleActions[10]!]);
    expect(mask[ACTION_OFFSET.DISCARD + TILE.W1]).toBe(1);
    expect(mask[ACTION_OFFSET.PASS]).toBe(1);
    expect(mask[ACTION_OFFSET.PENG]).toBe(0);

    // Even if an illegal action has a higher raw logit (999), selectBestLegalAction must pick a legal one
    const logits = new Float32Array(ACTION_SPACE_SIZE).fill(-10);
    logits[ACTION_OFFSET.PENG] = 999; // illegal
    logits[ACTION_OFFSET.PASS] = 2.5; // legal
    logits[ACTION_OFFSET.DISCARD + TILE.W1] = 1.0; // legal

    const chosen = selectBestLegalAction(logits, [sampleActions[0]!, sampleActions[10]!]);
    expect(chosen).toEqual(sampleActions[10]);
  });

  it('runs full games with OnnxAgent (mock ONNX session and fallback mode)', async () => {
    const mockSession: OnnxInferenceSession = {
      runPolicy(_features, legalMask) {
        const logits = new Float32Array(ACTION_SPACE_SIZE);
        for (let i = 0; i < ACTION_SPACE_SIZE; i++) {
          logits[i] = legalMask[i]! > 0.5 ? i * 0.01 : -1e9;
        }
        return logits;
      },
    };

    const onnxWithModel = new OnnxAgent({ name: 'MockONNX', session: mockSession });
    const onnxFallback = new OnnxAgent({
      name: 'FallbackONNX',
      loadSession: async () => null,
    });

    const match = await runMatch(
      [onnxWithModel, onnxFallback, onnxWithModel, onnxFallback],
      { seed: 8888 },
    );

    expect(onnxWithModel.isModelReady()).toBe(true);
    expect(onnxFallback.isModelReady()).toBe(false);
    expect(match.steps).toBeGreaterThan(0);
    const sum = match.result.scoreDeltas.reduce((a, b) => a + b, 0);
    expect(sum).toBe(0);
  });
});
