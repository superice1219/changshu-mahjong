import fs from 'node:fs';
import path from 'node:path';
import {
  ACTION_SPACE_SIZE,
  actionToIndex,
  buildLegalActionMask,
  encodeObservation,
  FEATURE_DIM,
  RuleBasedAgent,
} from '../src/ai/index.js';
import { GameEngine, type PlayerId } from '../src/core/index.js';

/**
 * High-speed self-play dataset generator for Changshu Mahjong PyTorch training.
 *
 * Usage:
 *   npm run gen:data
 *   npm run gen:data -- --games=5000 --out=ml/data/dataset.bin --seed=2026
 *
 * Binary record layout (606 bytes per sample, little-endian):
 * - [  0..494] (495 bytes): uint8 quantized features (val * 255)
 * - [495..600] (106 bytes): uint8 legal action mask (0 or 1)
 * - [601]      (  1 byte ): uint8 chosen action index (0..105)
 * - [602..605] (  4 bytes): float32 final_score for this player
 */

const RECORD_BYTES = FEATURE_DIM + ACTION_SPACE_SIZE + 1 + 4;

interface PendingSample {
  playerId: PlayerId;
  featuresU8: Uint8Array;
  maskU8: Uint8Array;
  actionIdx: number;
}

function parseArg(name: string, defaultValue: string): string {
  const prefix = `--${name}=`;
  const found = process.argv.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : defaultValue;
}

async function main(): Promise<void> {
  const numGames = Number(parseArg('games', '3000'));
  const seedBase = Number(parseArg('seed', '202601'));
  const outPath = path.resolve(parseArg('out', 'ml/data/dataset.bin'));
  const metaPath = outPath.replace(/\.bin$/i, '.meta.json');

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const fd = fs.openSync(outPath, 'w');

  const agents = [
    new RuleBasedAgent('RuleAI-0'),
    new RuleBasedAgent('RuleAI-1'),
    new RuleBasedAgent('RuleAI-2'),
    new RuleBasedAgent('RuleAI-3'),
  ] as const;

  let totalSamples = 0;
  let totalWins = 0;
  let totalDraws = 0;
  const startTime = Date.now();

  console.log(
    `[DatasetGen] Generating ${numGames} self-play games (FEATURE_DIM=${FEATURE_DIM}, ACTION_SPACE=${ACTION_SPACE_SIZE})...`,
  );

  for (let g = 0; g < numGames; g++) {
    const engine = GameEngine.createGame({
      seed: seedBase + g,
      dealerId: (g % 4) as PlayerId,
      allowChi: true,
      allowMultiHu: true,
      scoring: {
        enableSeatFlower: true,
        minZiMoFlowers: 2,
        minDianPaoFlowers: 3,
        maxFlowers: 30,
      },
    });

    const pending: PendingSample[] = [];
    let steps = 0;

    while (!engine.isFinished() && steps < 2000) {
      const activePlayers = engine.getActivePlayers();
      const pid = activePlayers[0]!;
      const obs = engine.getObservation(pid);
      const legal = engine.getLegalActions(pid);
      const action = agents[pid].chooseAction(obs, legal);

      // Only record genuine decision points (skip forced 1-action steps)
      if (legal.length > 1) {
        const featF32 = encodeObservation(obs);
        const maskF32 = buildLegalActionMask(legal);
        const featuresU8 = new Uint8Array(FEATURE_DIM);
        for (let i = 0; i < FEATURE_DIM; i++) {
          featuresU8[i] = Math.round(featF32[i]! * 255);
        }
        const maskU8 = new Uint8Array(ACTION_SPACE_SIZE);
        for (let i = 0; i < ACTION_SPACE_SIZE; i++) {
          maskU8[i] = maskF32[i]! > 0.5 ? 1 : 0;
        }
        pending.push({
          playerId: pid,
          featuresU8,
          maskU8,
          actionIdx: actionToIndex(action),
        });
      }

      engine.step(action);
      steps += 1;
    }

    const result = engine.getResult()!;
    if (result.isDraw) totalDraws += 1;
    else totalWins += 1;

    // Pack all samples from this game into one contiguous buffer and write once
    const gameBuf = Buffer.allocUnsafe(pending.length * RECORD_BYTES);
    for (let i = 0; i < pending.length; i++) {
      const s = pending[i]!;
      const base = i * RECORD_BYTES;
      gameBuf.set(s.featuresU8, base);
      gameBuf.set(s.maskU8, base + FEATURE_DIM);
      gameBuf[base + FEATURE_DIM + ACTION_SPACE_SIZE] = s.actionIdx;
      gameBuf.writeFloatLE(
        result.scoreDeltas[s.playerId],
        base + FEATURE_DIM + ACTION_SPACE_SIZE + 1,
      );
    }

    fs.writeSync(fd, gameBuf);
    totalSamples += pending.length;

    if ((g + 1) % 250 === 0 || g + 1 === numGames) {
      const elapsedSec = (Date.now() - startTime) / 1000;
      const mb = (totalSamples * RECORD_BYTES) / (1024 * 1024);
      console.log(
        `[DatasetGen] ${g + 1}/${numGames} games | ${totalSamples.toLocaleString()} samples | ${mb.toFixed(1)} MB | ${elapsedSec.toFixed(1)}s`,
      );
    }
  }

  fs.closeSync(fd);

  const meta = {
    version: 1,
    feature_dim: FEATURE_DIM,
    action_space_size: ACTION_SPACE_SIZE,
    record_bytes: RECORD_BYTES,
    num_games: numGames,
    num_samples: totalSamples,
    wins: totalWins,
    draws: totalDraws,
    seed_base: seedBase,
    created_at: new Date().toISOString(),
  };
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf-8');

  console.log(`[DatasetGen] Done! Saved:\n  - ${outPath}\n  - ${metaPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
