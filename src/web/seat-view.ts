import type {
  Action,
  GameResult,
  GameState,
  PlayerId,
  PlayerObservation,
  PlayerState,
  PublicPlayerView,
} from '../core/types.js';

/**
 * Maps an absolute seat ID (0..3) into the local player's perspective where
 * the local player is always seat 0 (bottom of the 3D table).
 */
export function toLocalSeat(absSeat: PlayerId, mySeat: PlayerId): PlayerId {
  return (((absSeat - mySeat) % 4) + 4) % 4 as PlayerId;
}

/**
 * Maps a local perspective seat ID (0..3) back to the authoritative absolute seat ID.
 */
export function toAbsoluteSeat(localSeat: PlayerId, mySeat: PlayerId): PlayerId {
  return ((localSeat + mySeat) % 4) as PlayerId;
}

function rotateTuple4<T>(
  tuple: readonly [T, T, T, T],
  mySeat: PlayerId,
): [T, T, T, T] {
  return [
    tuple[toAbsoluteSeat(0, mySeat)],
    tuple[toAbsoluteSeat(1, mySeat)],
    tuple[toAbsoluteSeat(2, mySeat)],
    tuple[toAbsoluteSeat(3, mySeat)],
  ];
}

function rotateMatrix4(
  matrix: readonly [
    readonly [number, number, number, number],
    readonly [number, number, number, number],
    readonly [number, number, number, number],
    readonly [number, number, number, number],
  ],
  mySeat: PlayerId,
): [
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
] {
  const out: number[][] = [];
  for (let localRow = 0; localRow < 4; localRow++) {
    const absRow = toAbsoluteSeat(localRow as PlayerId, mySeat);
    const row: number[] = [];
    for (let localCol = 0; localCol < 4; localCol++) {
      const absCol = toAbsoluteSeat(localCol as PlayerId, mySeat);
      row.push(matrix[absRow]![absCol]!);
    }
    out.push(row);
  }
  return out as [
    [number, number, number, number],
    [number, number, number, number],
    [number, number, number, number],
    [number, number, number, number],
  ];
}

export function rotateActionToLocal(action: Action, mySeat: PlayerId): Action {
  return {
    ...action,
    playerId: toLocalSeat(action.playerId, mySeat),
  };
}

export function rotateActionToAbsolute(action: Action, mySeat: PlayerId): Action {
  return {
    ...action,
    playerId: toAbsoluteSeat(action.playerId, mySeat),
  };
}

function rotatePublicPlayerView(view: PublicPlayerView, mySeat: PlayerId): PublicPlayerView {
  return {
    ...view,
    id: toLocalSeat(view.id, mySeat),
    melds: view.melds.map((m) => ({
      ...m,
      fromPlayer: toLocalSeat(m.fromPlayer, mySeat),
    })),
  };
}

function rotatePlayerState(player: PlayerState, mySeat: PlayerId): PlayerState {
  return {
    ...player,
    id: toLocalSeat(player.id, mySeat),
    melds: player.melds.map((m) => ({
      ...m,
      fromPlayer: toLocalSeat(m.fromPlayer, mySeat),
    })),
  };
}

export function rotateResultForLocalSeat(result: GameResult, mySeat: PlayerId): GameResult {
  if (mySeat === 0) return result;
  return {
    ...result,
    winners: result.winners.map((w) => ({
      ...w,
      winnerId: toLocalSeat(w.winnerId, mySeat),
      fromPlayer: toLocalSeat(w.fromPlayer, mySeat),
      chengBaoPayer: w.chengBaoPayer !== null ? toLocalSeat(w.chengBaoPayer, mySeat) : null,
      payments: rotateTuple4(w.payments, mySeat),
    })),
    scoreDeltas: rotateTuple4(result.scoreDeltas, mySeat),
  };
}

/**
 * Rotates an authoritative PlayerObservation for `mySeat` so that `mySeat` becomes
 * seat 0 (bottom of the 3D table), preserving counter-clockwise neighbor order.
 */
export function rotateObservationForLocalSeat(
  obs: PlayerObservation,
  mySeat: PlayerId,
): PlayerObservation {
  if (mySeat === 0) return obs;

  const rotatedPlayers = rotateTuple4(obs.players, mySeat).map((p) =>
    rotatePublicPlayerView(p, mySeat),
  ) as [PublicPlayerView, PublicPlayerView, PublicPlayerView, PublicPlayerView];

  return {
    ...obs,
    observerId: 0,
    dealerId: toLocalSeat(obs.dealerId, mySeat),
    currentPlayer: toLocalSeat(obs.currentPlayer, mySeat),
    players: rotatedPlayers,
    feedMatrix: rotateMatrix4(obs.feedMatrix, mySeat),
    lastAction: obs.lastAction ? rotateActionToLocal(obs.lastAction, mySeat) : null,
    pendingFromPlayer:
      obs.pendingFromPlayer !== null ? toLocalSeat(obs.pendingFromPlayer, mySeat) : null,
    result: obs.result ? rotateResultForLocalSeat(obs.result, mySeat) : null,
  };
}

/**
 * Rotates a revealed full GameState (used at hand settlement) into the local seat perspective.
 */
export function rotateGameStateForLocalSeat(
  state: GameState,
  mySeat: PlayerId,
): GameState {
  if (mySeat === 0) return state;

  const rotatedPlayers = rotateTuple4(state.players, mySeat).map((p) =>
    rotatePlayerState(p, mySeat),
  ) as [PlayerState, PlayerState, PlayerState, PlayerState];

  return {
    ...state,
    currentPlayer: toLocalSeat(state.currentPlayer, mySeat),
    players: rotatedPlayers,
    feedMatrix: rotateMatrix4(state.feedMatrix, mySeat),
    lastAction: state.lastAction ? rotateActionToLocal(state.lastAction, mySeat) : null,
    result: state.result ? rotateResultForLocalSeat(state.result, mySeat) : null,
  };
}
