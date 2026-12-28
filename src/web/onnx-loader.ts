import { ACTION_SPACE_SIZE, FEATURE_DIM } from '../ai/features.js';
import type { OnnxInferenceSession } from '../ai/onnx-agent.js';

export const DEFAULT_ONNX_MODEL_URL = './models/changshu_ai.onnx';

let cachedSessionPromise: Promise<OnnxInferenceSession | null> | null = null;

/**
 * Loads `changshu_ai.onnx` in the browser (or Capacitor WebView) using `onnxruntime-web`.
 * Uses dynamic import so `RuleBasedAgent` users pay zero WASM startup overhead.
 * Returns `null` cleanly if the model file is not present yet.
 */
export function loadBrowserOnnxSession(
  modelUrl = DEFAULT_ONNX_MODEL_URL,
): Promise<OnnxInferenceSession | null> {
  if (cachedSessionPromise) {
    return cachedSessionPromise;
  }

  cachedSessionPromise = (async (): Promise<OnnxInferenceSession | null> => {
    try {
      // Quick HEAD check so a missing model doesn't trigger noisy ORT fetch errors
      const head = await fetch(modelUrl, { method: 'HEAD' });
      if (!head.ok) {
        return null;
      }

      const ort = await import('onnxruntime-web');
      ort.env.wasm.numThreads = 1;

      const isLocalDev =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

      const ortVer = ort.env.versions?.web || '1.31.1';
      const cdnCandidates = isLocalDev
        ? [undefined]
        : [
            `https://cdn.jsdmirror.com/npm/onnxruntime-web@${ortVer}/dist/`,
            `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ortVer}/dist/`,
          ];

      let session: Awaited<ReturnType<typeof ort.InferenceSession.create>> | null = null;
      let lastErr: unknown = null;
      for (const wasmPath of cdnCandidates) {
        try {
          if (wasmPath) {
            ort.env.wasm.wasmPaths = wasmPath;
          }
          session = await ort.InferenceSession.create(modelUrl, {
            executionProviders: ['wasm'],
            graphOptimizationLevel: 'all',
          });
          break;
        } catch (err) {
          lastErr = err;
        }
      }

      if (!session) {
        throw lastErr ?? new Error('Failed to create ONNX session');
      }

      return {
        async runPolicy(
          features: Float32Array,
          legalMask: Float32Array,
        ): Promise<Float32Array> {
          const feeds = {
            features: new ort.Tensor('float32', features, [1, FEATURE_DIM]),
            legal_mask: new ort.Tensor('float32', legalMask, [1, ACTION_SPACE_SIZE]),
          };
          const results = await session.run(feeds);
          const policyTensor = results.policy_logits;
          if (!policyTensor) {
            throw new Error('ONNX model output missing policy_logits');
          }
          return policyTensor.data as Float32Array;
        },
      };
    } catch (err) {
      console.warn('[ONNX] Failed to load browser ONNX session:', err);
      return null;
    }
  })();

  return cachedSessionPromise;
}

export function resetBrowserOnnxCache(): void {
  cachedSessionPromise = null;
}
