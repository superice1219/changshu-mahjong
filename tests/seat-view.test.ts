import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine.js';
import { MatchProgress } from '../src/web/match-progress.js';
import {
  rotateActionToAbsolute,
  rotateActionToLocal,
  rotateObservationForLocalSeat,
  toAbsoluteSeat,
  toLocalSeat,
} from '../src/web/seat-view.js';

describe('seat-view perspective rotation', () => {
  it('maps absolute and local seats bijectively for all 4 seats', () => {
    for (const mySeat of [0, 1, 2, 3] as const) {
      expect(toLocalSeat(mySeat, mySeat)).toBe(0);
      for (const abs of [0, 1, 2, 3] as const) {
        const local = toLocalSeat(abs, mySeat);
        expect(toAbsoluteSeat(local, mySeat)).toBe(abs);
      }
    }
  });

  it('rotates PlayerObservation so mySeat becomes local seat 0 with preserved neighbor order', () => {
    const engine = GameEngine.createGame({ seed: 12345, dealerId: 1 });
    const absObs = engine.getObservation(2);
    const localObs = rotateObservationForLocalSeat(absObs, 2);

    expect(localObs.observerId).toBe(0);
    // Dealer was abs seat 1 -> from seat 2's perspective, seat 1 is left neighbor (local seat 3)
    expect(localObs.dealerId).toBe(3);
    expect(localObs.currentPlayer).toBe(3);
    expect(localObs.players[0].id).toBe(0);
    expect(localObs.players[0].seatWind).toBe(absObs.players[2].seatWind);
    expect(localObs.players[1].seatWind).toBe(absObs.players[3].seatWind);
    expect(localObs.players[2].seatWind).toBe(absObs.players[0].seatWind);
    expect(localObs.players[3].seatWind).toBe(absObs.players[1].seatWind);
    expect(localObs.myHand).toEqual(absObs.myHand);
  });

  it('round-trips actions between local and absolute seat coordinates', () => {
    const absAction = { type: 'DISCARD' as const, playerId: 3 as const, tile: 5 };
    const local = rotateActionToLocal(absAction, 2);
    expect(local.playerId).toBe(1);
    expect(rotateActionToAbsolute(local, 2)).toEqual(absAction);
  });

  it('round-trips MatchProgress snapshot accurately', () => {
    const progress = new MatchProgress(2, 3);
    progress.startNextHand();
    progress.recordHandResult({
      isDraw: false,
      winners: [
        {
          winnerId: 1,
          fromPlayer: 0,
          winType: 'DIAN_PAO',
          winningTile: 0,
          score: {
            items: [],
            rawTotal: 3,
            cappedTotal: 3,
            thresholdFlowers: 3,
            patterns: [],
            isMenQing: false,
          },
          chengBaoPayer: null,
          isQiangGangBaoPei: false,
          payments: [-3, 3, 0, 0],
        },
      ],
      scoreDeltas: [-3, 3, 0, 0],
    });
    const snap = progress.getSnapshot();
    const restored = MatchProgress.fromSnapshot(snap);
    expect(restored.getSnapshot()).toEqual(snap);
    expect(restored.formatHudText()).toBe(progress.formatHudText());
  });
});
