import { canWin } from './hu.js';
import { evaluateWinningHand, meetsWinThreshold } from './scoring.js';
import {
  getTileRank,
  getTileSuit,
  isDragonTile,
  isFlowerTile,
  isSuitedTile,
  isWindTile,
  sortTiles,
} from './tiles.js';
import {
  DEFAULT_ELO_ASSIST_CONFIG,
  DEFAULT_GAME_CONFIG,
  DEFAULT_SCORING_CONFIG,
  type Action,
  type GameConfig,
  type GameResult,
  type GameState,
  type PartialGameConfig,
  type PendingResponseState,
  type PlayerId,
  type PlayerObservation,
  type PlayerState,
  type PublicMeld,
  type PublicPlayerView,
  type TileKind,
  type WindIndex,
  type WinnerSettlement,
  type WinType,
} from './types.js';
import { createShuffledWall } from './wall.js';

const ALL_PLAYERS: readonly PlayerId[] = [0, 1, 2, 3];

function nextPlayer(id: PlayerId): PlayerId {
  return ((id + 1) % 4) as PlayerId;
}

function removeOneTile(hand: TileKind[], tile: TileKind): void {
  const idx = hand.indexOf(tile);
  if (idx === -1) {
    throw new Error(`Tile ${tile} not found in hand`);
  }
  hand.splice(idx, 1);
}

function removeTiles(hand: TileKind[], tile: TileKind, count: number): void {
  for (let i = 0; i < count; i++) {
    removeOneTile(hand, tile);
  }
}

function actionsEqual(a: Action, b: Action): boolean {
  if (a.type !== b.type || a.playerId !== b.playerId) return false;
  switch (a.type) {
    case 'PASS':
      return true;
    case 'DISCARD':
    case 'PENG':
    case 'MING_GANG':
    case 'AN_GANG':
    case 'BU_GANG':
      return a.tile === (b as typeof a).tile;
    case 'HU':
      return a.tile === (b as typeof a).tile && a.winType === (b as typeof a).winType;
    case 'CHI': {
      const bChi = b as typeof a;
      return (
        a.tile === bChi.tile &&
        a.meldTiles[0] === bChi.meldTiles[0] &&
        a.meldTiles[1] === bChi.meldTiles[1] &&
        a.meldTiles[2] === bChi.meldTiles[2]
      );
    }
  }
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export class GameEngine {
  private state: GameState;

  private constructor(state: GameState) {
    this.state = state;
  }

  /**
   * Creates a new Changshu Mahjong game, deals tiles, and performs initial flower replacement.
   */
  public static createGame(partialConfig: PartialGameConfig = {}): GameEngine {
    const config: GameConfig = {
      ...DEFAULT_GAME_CONFIG,
      ...partialConfig,
      scoring: {
        ...DEFAULT_SCORING_CONFIG,
        ...(partialConfig.scoring ?? {}),
      },
      eloAssist: {
        ...DEFAULT_ELO_ASSIST_CONFIG,
        ...(partialConfig.eloAssist ?? {}),
        playerScores: partialConfig.eloAssist?.playerScores
          ? ([...partialConfig.eloAssist.playerScores] as [number, number, number, number])
          : [...DEFAULT_ELO_ASSIST_CONFIG.playerScores],
        noWinStreaks: partialConfig.eloAssist?.noWinStreaks
          ? ([...partialConfig.eloAssist.noWinStreaks] as [number, number, number, number])
          : [...DEFAULT_ELO_ASSIST_CONFIG.noWinStreaks],
      },
    };

    const wall = config.initialWall
      ? [...config.initialWall]
      : createShuffledWall(config.seed);

    const players: [PlayerState, PlayerState, PlayerState, PlayerState] = [
      GameEngine.createEmptyPlayer(0, config.dealerId),
      GameEngine.createEmptyPlayer(1, config.dealerId),
      GameEngine.createEmptyPlayer(2, config.dealerId),
      GameEngine.createEmptyPlayer(3, config.dealerId),
    ];

    const state: GameState = {
      config,
      phase: 'PLAYING',
      turn: 0,
      currentPlayer: config.dealerId,
      wall,
      players,
      feedMatrix: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      afterKongDraw: false,
      afterFlowerDraw: false,
      isFirstRoundIntact: true,
      isLastTileTurn: false,
      lastDrawnTile: null,
      lastAction: null,
      pendingResponse: null,
      result: null,
      actionHistory: [],
    };

    const engine = new GameEngine(state);
    engine.dealInitialHands();
    return engine;
  }

  /**
   * Restores a GameEngine from a previously serialized GameState.
   */
  public static fromState(state: GameState): GameEngine {
    return new GameEngine(cloneJson(state));
  }

  private static createEmptyPlayer(id: PlayerId, dealerId: PlayerId): PlayerState {
    const seatWind = ((id - dealerId + 4) % 4) as WindIndex;
    return {
      id,
      seatWind,
      hand: [],
      melds: [],
      flowers: [],
      discards: [],
      missedHuTiles: [],
    };
  }

  public getState(): GameState {
    return cloneJson(this.state);
  }

  public isFinished(): boolean {
    return this.state.phase === 'FINISHED';
  }

  public getResult(): GameResult | null {
    return this.state.result ? cloneJson(this.state.result) : null;
  }

  private drawableCount(): number {
    return Math.max(0, this.state.wall.length - this.state.config.deadWallReserve);
  }

  private dealInitialHands(): void {
    const { wall, players, config } = this.state;

    // Deal 13 tiles to each player in player-id order (0, 1, 2, 3), then 1 extra tile to dealer.
    for (const pid of ALL_PLAYERS) {
      for (let i = 0; i < 13; i++) {
        const tile = wall.shift();
        if (tile === undefined) {
          this.finishAsDraw();
          return;
        }
        players[pid].hand.push(tile);
      }
    }

    const dealerExtra = wall.shift();
    if (dealerExtra === undefined) {
      this.finishAsDraw();
      return;
    }
    players[config.dealerId].hand.push(dealerExtra);
    let dealerLastTile = dealerExtra;

    // Initial flower replacement starting from dealer in turn order (supports chained flowers)
    for (let offset = 0; offset < 4; offset++) {
      const pid = ((config.dealerId + offset) % 4) as PlayerId;
      const player = players[pid];

      let idx = player.hand.findIndex((t) => isFlowerTile(t));
      while (idx !== -1) {
        const flower = player.hand.splice(idx, 1)[0]!;
        player.flowers.push(flower);

        if (this.drawableCount() <= 0) {
          this.finishAsDraw();
          return;
        }
        let replacement = wall.pop()!;
        while (isFlowerTile(replacement)) {
          player.flowers.push(replacement);
          if (this.drawableCount() <= 0) {
            this.finishAsDraw();
            return;
          }
          replacement = wall.pop()!;
        }
        player.hand.push(replacement);
        if (pid === config.dealerId) {
          dealerLastTile = replacement;
        }
        idx = player.hand.findIndex((t) => isFlowerTile(t));
      }

      player.hand = sortTiles(player.hand);
    }

    this.state.lastDrawnTile = dealerLastTile;
    this.state.isLastTileTurn = this.drawableCount() === 0;
  }

  /**
   * Subtle asymmetric ELO drought assist:
   * - Activates gently after `streakThreshold` (default 4) consecutive winless hands,
   *   growing exponentially (`baseBoostProb * expGrowthRate^(streak - threshold)`) up to `maxBoostProb`.
   * - Also grants a small secondary bump if cumulative loss exceeds `lossThreshold`.
   * - Winning / recently-winning players are NEVER penalized (0% modification).
   * - Only swaps within the next `lookaheadDepth` (default 4) wall tiles when the top tile is
   *   unrelated/dead or a tenpai/zimo tile is right ahead, keeping draws natural and deck-conserving.
   */
  private maybeApplyEloAssist(playerId: PlayerId): void {
    const elo = this.state.config.eloAssist;
    if (!elo.enabled || elo.maxBoostProb <= 0 || elo.lookaheadDepth <= 1) return;

    const streak = elo.noWinStreaks[playerId] ?? 0;
    const deficit = -(elo.playerScores[playerId] ?? 0);

    let boostProb = 0;
    if (streak >= elo.streakThreshold) {
      const extraHands = streak - elo.streakThreshold;
      boostProb = elo.baseBoostProb * Math.pow(elo.expGrowthRate, extraHands);
    }
    if (deficit >= elo.lossThreshold) {
      const lossRatio = Math.min(1, (deficit - elo.lossThreshold) / Math.max(1, elo.lossThreshold * 2));
      boostProb += elo.baseBoostProb * (0.4 + 0.6 * lossRatio);
    }

    if (boostProb <= 0) return;
    boostProb = Math.min(elo.maxBoostProb, boostProb);

    const avail = Math.min(elo.lookaheadDepth, this.drawableCount());
    if (avail <= 1) return;

    // Deterministic hash roll in [0, 1) so replays/serialization remain reproducible
    let h =
      (this.state.config.seed ^
        Math.imul(this.state.turn + 1, 2654435761) ^
        Math.imul(playerId + 1, 2246822519) ^
        Math.imul(this.state.wall.length, 3266489917)) >>>
      0;
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    h = (h ^ (h >>> 13)) >>> 0;
    const roll = h / 4294967296;

    if (roll >= boostProb) return;

    const player = this.state.players[playerId];
    const headScore = this.scoreHelpfulDraw(player, this.state.wall[0]!);
    let bestIdx = 0;
    let bestScore = headScore;

    for (let i = 1; i < avail; i++) {
      const s = this.scoreHelpfulDraw(player, this.state.wall[i]!);
      if (s > bestScore) {
        bestScore = s;
        bestIdx = i;
      }
    }

    // Subtlety guard: if the top tile is ALREADY useful (pair/connector/flower), only swap for a
    // genuinely big jump (e.g., completing a meld or direct Hu); if top tile is dead/unrelated, swap!
    const isHeadDead = headScore < 18;
    const isBigUpgrade = bestScore >= headScore + 35;
    if (bestIdx > 0 && (isHeadDead || isBigUpgrade)) {
      const tmp = this.state.wall[0]!;
      this.state.wall[0] = this.state.wall[bestIdx]!;
      this.state.wall[bestIdx] = tmp;
    }
  }

  private scoreHelpfulDraw(player: PlayerState, tile: TileKind): number {
    // 1. Flower tiles help satisfy 两花自摸三花冲 & add score
    if (isFlowerTile(tile)) return 28;

    const hand = player.hand;
    // 2. Immediate winning draw (自摸)
    if (canWin([...hand, tile], player.melds.length, this.state.config.allowSevenPairs)) {
      return 100;
    }

    let score = 0;
    let sameCount = 0;
    const suitCounts: Record<string, number> = { wan: 0, tiao: 0, tong: 0 };
    for (const h of hand) {
      if (h === tile) sameCount++;
      if (isSuitedTile(h)) {
        const s = getTileSuit(h);
        suitCounts[s] = (suitCounts[s] ?? 0) + 1;
      }
    }

    const isHonor = isDragonTile(tile) || isWindTile(tile);
    if (sameCount >= 2) {
      // Completes a triplet (暗刻 — honor triplet is worth +2 flowers!)
      score += isHonor ? 65 : 45;
    } else if (sameCount === 1) {
      // Forms a pair
      score += isHonor ? 24 : 18;
    }

    if (isSuitedTile(tile)) {
      const rank = getTileRank(tile);
      const has = (t: TileKind): boolean => hand.includes(t);
      const hasM2 = rank >= 3 && has(tile - 2);
      const hasM1 = rank >= 2 && has(tile - 1);
      const hasP1 = rank <= 8 && has(tile + 1);
      const hasP2 = rank <= 7 && has(tile + 2);

      // Completes a 3-tile sequence
      if ((hasM2 && hasM1) || (hasM1 && hasP1) || (hasP1 && hasP2)) {
        score += 42;
      } else if (hasM1 || hasP1) {
        // Forms an adjacent 2-sided connector (两面搭子)
        score += rank >= 2 && rank <= 8 ? 24 : 16;
      } else if (hasM2 || hasP2) {
        // Forms a kanchan connector (嵌张搭子)
        score += 12;
      }

      // Bonus for matching dominant suit (helps clarify flush / connected hand)
      const suit = getTileSuit(tile);
      if ((suitCounts[suit] ?? 0) >= 6) {
        score += 10;
      }
    }

    return score;
  }

  private drawFromHead(playerId: PlayerId): boolean {
    if (this.drawableCount() <= 0) {
      this.finishAsDraw();
      return false;
    }

    this.maybeApplyEloAssist(playerId);

    const player = this.state.players[playerId];
    let tile = this.state.wall.shift()!;
    let replacedFlower = false;

    while (isFlowerTile(tile)) {
      replacedFlower = true;
      player.flowers.push(tile);
      if (this.drawableCount() <= 0) {
        this.finishAsDraw();
        return false;
      }
      tile = this.state.wall.pop()!;
    }

    player.hand.push(tile);
    player.hand = sortTiles(player.hand);
    player.missedHuTiles = [];
    this.state.lastDrawnTile = tile;
    this.state.afterKongDraw = false;
    this.state.afterFlowerDraw = replacedFlower;
    this.state.isLastTileTurn = this.drawableCount() === 0;
    return true;
  }

  private drawReplacementFromTail(playerId: PlayerId): boolean {
    if (this.drawableCount() <= 0) {
      this.finishAsDraw();
      return false;
    }

    const player = this.state.players[playerId];
    let tile = this.state.wall.pop()!;

    while (isFlowerTile(tile)) {
      player.flowers.push(tile);
      if (this.drawableCount() <= 0) {
        this.finishAsDraw();
        return false;
      }
      tile = this.state.wall.pop()!;
    }

    player.hand.push(tile);
    player.hand = sortTiles(player.hand);
    player.missedHuTiles = [];
    this.state.lastDrawnTile = tile;
    this.state.afterKongDraw = true;
    this.state.afterFlowerDraw = false;
    this.state.isLastTileTurn = this.drawableCount() === 0;
    return true;
  }

  private isTianHu(playerId: PlayerId, winType: WinType): boolean {
    if (winType !== 'ZIMO' || playerId !== this.state.config.dealerId) return false;
    if (!this.state.isFirstRoundIntact) return false;
    return this.state.players.every((p) => p.discards.length === 0 && p.melds.length === 0);
  }

  private isDiHu(playerId: PlayerId, winType: WinType): boolean {
    if (winType !== 'ZIMO' || playerId === this.state.config.dealerId) return false;
    if (!this.state.isFirstRoundIntact) return false;
    const p = this.state.players[playerId];
    return p.discards.length === 0 && p.melds.length === 0;
  }

  /**
   * Returns all legal actions for the given player at the current moment.
   * Returns [] if it is not the player's turn to act.
   */
  public getLegalActions(playerId: PlayerId): Action[] {
    if (this.state.phase === 'FINISHED') {
      return [];
    }

    if (this.state.phase === 'WAITING_RESPONSE') {
      const pending = this.state.pendingResponse;
      if (!pending || !pending.pendingPlayers.includes(playerId)) {
        return [];
      }
      const legal = pending.legalByPlayer[playerId];
      return legal ? cloneJson(legal) : [];
    }

    // PLAYING phase
    if (playerId !== this.state.currentPlayer) {
      return [];
    }

    const player = this.state.players[playerId];
    const actions: Action[] = [];

    // 1. Self-draw HU (ZIMO)
    if (this.state.lastDrawnTile !== null) {
      const score = evaluateWinningHand({
        concealedTiles: player.hand,
        melds: player.melds,
        flowers: player.flowers,
        winningTile: this.state.lastDrawnTile,
        winType: 'ZIMO',
        seatWind: player.seatWind,
        roundWind: this.state.config.roundWind,
        isAfterKong: this.state.afterKongDraw,
        isAfterFlowerDraw: this.state.afterFlowerDraw,
        isLastTile: this.state.isLastTileTurn,
        isTianHu: this.isTianHu(playerId, 'ZIMO'),
        isDiHu: this.isDiHu(playerId, 'ZIMO'),
        allowSevenPairs: this.state.config.allowSevenPairs,
        scoring: this.state.config.scoring,
      });
      if (score && meetsWinThreshold(score, 'ZIMO', this.state.config.scoring)) {
        actions.push({
          type: 'HU',
          playerId,
          tile: this.state.lastDrawnTile,
          winType: 'ZIMO',
        });
      }
    }

    // 2. AN_GANG & BU_GANG (only if wall has drawable tiles for replacement)
    if (this.drawableCount() > 0) {
      const counts = new Map<TileKind, number>();
      for (const t of player.hand) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }

      for (const [tile, count] of counts.entries()) {
        if (count === 4) {
          actions.push({ type: 'AN_GANG', playerId, tile });
        }
      }

      for (const meld of player.melds) {
        if (meld.type === 'PENG') {
          const tile = meld.tiles[0]!;
          if ((counts.get(tile) ?? 0) >= 1) {
            actions.push({ type: 'BU_GANG', playerId, tile });
          }
        }
      }
    }

    // 3. DISCARD (one action per unique tile kind in hand)
    const seen = new Set<TileKind>();
    for (const tile of player.hand) {
      if (!seen.has(tile)) {
        seen.add(tile);
        actions.push({ type: 'DISCARD', playerId, tile });
      }
    }

    return actions;
  }

  /**
   * Returns which players currently have legal actions to take.
   */
  public getActivePlayers(): PlayerId[] {
    if (this.state.phase === 'FINISHED') return [];
    if (this.state.phase === 'WAITING_RESPONSE') {
      return [...(this.state.pendingResponse?.pendingPlayers ?? [])];
    }
    return [this.state.currentPlayer];
  }

  /**
   * Advances the game state by applying a legal action.
   */
  public step(action: Action): GameState {
    if (this.state.phase === 'FINISHED') {
      throw new Error('Cannot step a finished game');
    }

    const legalActions = this.getLegalActions(action.playerId);
    const matched = legalActions.find((a) => actionsEqual(a, action));
    if (!matched) {
      throw new Error(
        `Illegal action for player ${action.playerId}: ${JSON.stringify(action)}. Legal: ${JSON.stringify(legalActions)}`,
      );
    }

    this.state.actionHistory.push(cloneJson(matched));
    this.state.lastAction = cloneJson(matched);

    if (this.state.phase === 'WAITING_RESPONSE') {
      this.handleResponseStep(matched);
    } else {
      this.handlePlayingStep(matched);
    }

    return this.getState();
  }

  private handlePlayingStep(action: Action): void {
    const player = this.state.players[action.playerId];
    this.state.turn += 1;

    switch (action.type) {
      case 'HU': {
        this.settleWinners([
          {
            winnerId: action.playerId,
            winType: 'ZIMO',
            winningTile: action.tile,
            fromPlayer: action.playerId,
          },
        ]);
        return;
      }

      case 'AN_GANG': {
        removeTiles(player.hand, action.tile, 4);
        player.melds.push({
          type: 'AN_GANG',
          tiles: [action.tile, action.tile, action.tile, action.tile],
          claimedTile: action.tile,
          fromPlayer: action.playerId,
        });
        player.missedHuTiles = [];
        this.state.isFirstRoundIntact = false;
        this.drawReplacementFromTail(action.playerId);
        return;
      }

      case 'BU_GANG': {
        removeOneTile(player.hand, action.tile);
        const pengMeld = player.melds.find(
          (m) => m.type === 'PENG' && m.tiles[0] === action.tile,
        );
        if (!pengMeld) {
          throw new Error(`PENG meld for tile ${action.tile} not found for BU_GANG`);
        }
        pengMeld.type = 'BU_GANG';
        pengMeld.tiles.push(action.tile);
        player.missedHuTiles = [];
        this.state.isFirstRoundIntact = false;

        // Check for 抢杠胡 (Robbing the Kong)
        const pending = this.buildQiangGangResponses(action.playerId, action.tile);
        if (pending) {
          this.state.phase = 'WAITING_RESPONSE';
          this.state.pendingResponse = pending;
        } else {
          this.drawReplacementFromTail(action.playerId);
        }
        return;
      }

      case 'DISCARD': {
        removeOneTile(player.hand, action.tile);
        player.discards.push(action.tile);
        this.state.lastDrawnTile = null;
        this.state.afterKongDraw = false;
        this.state.afterFlowerDraw = false;

        const pending = this.buildDiscardResponses(action.playerId, action.tile);
        if (pending) {
          this.state.phase = 'WAITING_RESPONSE';
          this.state.pendingResponse = pending;
        } else {
          const next = nextPlayer(action.playerId);
          this.state.currentPlayer = next;
          this.drawFromHead(next);
        }
        return;
      }

      default:
        throw new Error(`Unexpected action in PLAYING phase: ${action.type}`);
    }
  }

  private buildQiangGangResponses(
    kongPlayer: PlayerId,
    tile: TileKind,
  ): PendingResponseState | null {
    const pendingPlayers: PlayerId[] = [];
    const legalByPlayer: Record<number, Action[]> = {};

    for (let offset = 1; offset <= 3; offset++) {
      const pid = ((kongPlayer + offset) % 4) as PlayerId;
      const p = this.state.players[pid];

      if (this.state.config.enableMissedHu && p.missedHuTiles.includes(tile)) continue;

      const testHand = [...p.hand, tile];
      if (!canWin(testHand, p.melds.length, this.state.config.allowSevenPairs)) continue;

      const score = evaluateWinningHand({
        concealedTiles: testHand,
        melds: p.melds,
        flowers: p.flowers,
        winningTile: tile,
        winType: 'QIANG_GANG',
        seatWind: p.seatWind,
        roundWind: this.state.config.roundWind,
        isAfterKong: false,
        isLastTile: this.state.isLastTileTurn,
        allowSevenPairs: this.state.config.allowSevenPairs,
        scoring: this.state.config.scoring,
      });

      if (score && meetsWinThreshold(score, 'QIANG_GANG', this.state.config.scoring)) {
        pendingPlayers.push(pid);
        legalByPlayer[pid] = [
          { type: 'HU', playerId: pid, tile, winType: 'QIANG_GANG' },
          { type: 'PASS', playerId: pid },
        ];
      }
    }

    if (pendingPlayers.length === 0) return null;

    return {
      trigger: 'BU_GANG',
      tile,
      fromPlayer: kongPlayer,
      pendingPlayers,
      legalByPlayer,
      submitted: {},
    };
  }

  private buildDiscardResponses(
    discarder: PlayerId,
    tile: TileKind,
  ): PendingResponseState | null {
    const pendingPlayers: PlayerId[] = [];
    const legalByPlayer: Record<number, Action[]> = {};
    const canDrawReplacement = this.drawableCount() > 0;

    for (let offset = 1; offset <= 3; offset++) {
      const pid = ((discarder + offset) % 4) as PlayerId;
      const p = this.state.players[pid];
      const options: Action[] = [];

      // 1. HU (DIAN_PAO)
      if (!this.state.config.enableMissedHu || !p.missedHuTiles.includes(tile)) {
        const testHand = [...p.hand, tile];
        if (canWin(testHand, p.melds.length, this.state.config.allowSevenPairs)) {
          const score = evaluateWinningHand({
            concealedTiles: testHand,
            melds: p.melds,
            flowers: p.flowers,
            winningTile: tile,
            winType: 'DIAN_PAO',
            seatWind: p.seatWind,
            roundWind: this.state.config.roundWind,
            isAfterKong: false,
            isLastTile: this.state.isLastTileTurn,
            allowSevenPairs: this.state.config.allowSevenPairs,
            scoring: this.state.config.scoring,
          });
          if (score && meetsWinThreshold(score, 'DIAN_PAO', this.state.config.scoring)) {
            options.push({ type: 'HU', playerId: pid, tile, winType: 'DIAN_PAO' });
          }
        }
      }

      const tileCount = p.hand.filter((t) => t === tile).length;

      // 2. MING_GANG
      if (canDrawReplacement && tileCount >= 3) {
        options.push({ type: 'MING_GANG', playerId: pid, tile });
      }

      // 3. PENG
      if (tileCount >= 2) {
        options.push({ type: 'PENG', playerId: pid, tile });
      }

      // 4. CHI (only next player, if enabled and suited tile)
      if (this.state.config.allowChi && offset === 1 && isSuitedTile(tile)) {
        const rank = getTileRank(tile);
        const has = (t: TileKind): boolean => p.hand.includes(t);

        if (rank >= 3 && has(tile - 2) && has(tile - 1)) {
          options.push({
            type: 'CHI',
            playerId: pid,
            tile,
            meldTiles: [tile - 2, tile - 1, tile],
          });
        }
        if (rank >= 2 && rank <= 8 && has(tile - 1) && has(tile + 1)) {
          options.push({
            type: 'CHI',
            playerId: pid,
            tile,
            meldTiles: [tile - 1, tile, tile + 1],
          });
        }
        if (rank <= 7 && has(tile + 1) && has(tile + 2)) {
          options.push({
            type: 'CHI',
            playerId: pid,
            tile,
            meldTiles: [tile, tile + 1, tile + 2],
          });
        }
      }

      if (options.length > 0) {
        options.push({ type: 'PASS', playerId: pid });
        pendingPlayers.push(pid);
        legalByPlayer[pid] = options;
      }
    }

    if (pendingPlayers.length === 0) return null;

    return {
      trigger: 'DISCARD',
      tile,
      fromPlayer: discarder,
      pendingPlayers,
      legalByPlayer,
      submitted: {},
    };
  }

  private handleResponseStep(action: Action): void {
    const pending = this.state.pendingResponse;
    if (!pending) {
      throw new Error('No pending response state');
    }

    pending.submitted[action.playerId] = action;
    pending.pendingPlayers = pending.pendingPlayers.filter((p) => p !== action.playerId);

    if (pending.pendingPlayers.length > 0) {
      return;
    }

    this.resolvePendingResponses(pending);
  }

  private resolvePendingResponses(pending: PendingResponseState): void {
    const { trigger, tile, fromPlayer, legalByPlayer, submitted } = pending;

    // Record 漏胡 only when enableMissedHu is explicitly enabled
    if (this.state.config.enableMissedHu) {
      for (const pidStr of Object.keys(legalByPlayer)) {
        const pid = Number(pidStr) as PlayerId;
        const legal = legalByPlayer[pid]!;
        const chosen = submitted[pid];
        const couldHu = legal.some((a) => a.type === 'HU');
        if (couldHu && chosen?.type !== 'HU') {
          const missed = this.state.players[pid].missedHuTiles;
          if (!missed.includes(tile)) {
            missed.push(tile);
          }
        }
      }
    }

    // Order respondents by turn priority starting after fromPlayer
    const orderedRespondents: PlayerId[] = [];
    for (let offset = 1; offset <= 3; offset++) {
      const pid = ((fromPlayer + offset) % 4) as PlayerId;
      if (submitted[pid]) {
        orderedRespondents.push(pid);
      }
    }

    // Priority 1: HU (supports 一炮多响 if allowMultiHu)
    const huActions: Extract<Action, { type: 'HU' }>[] = [];
    for (const pid of orderedRespondents) {
      const act = submitted[pid]!;
      if (act.type === 'HU') {
        huActions.push(act);
      }
    }

    if (huActions.length > 0) {
      const winners = this.state.config.allowMultiHu ? huActions : [huActions[0]!];
      this.state.pendingResponse = null;
      this.settleWinners(
        winners.map((w) => ({
          winnerId: w.playerId,
          winType: w.winType,
          winningTile: w.tile,
          fromPlayer,
        })),
      );
      return;
    }

    // Priority 2: MING_GANG / PENG
    const gangOrPeng = orderedRespondents
      .map((pid) => submitted[pid]!)
      .find((a) => a.type === 'MING_GANG' || a.type === 'PENG');

    if (gangOrPeng) {
      this.state.pendingResponse = null;
      this.state.phase = 'PLAYING';
      const claimer = this.state.players[gangOrPeng.playerId];

      // Pop the claimed tile from discarder's discard pile
      this.state.players[fromPlayer].discards.pop();

      // Update feedMatrix[feeder][receiver]
      this.state.feedMatrix[fromPlayer][claimer.id] += 1;
      claimer.missedHuTiles = [];
      this.state.isFirstRoundIntact = false;
      this.state.afterFlowerDraw = false;

      if (gangOrPeng.type === 'MING_GANG') {
        removeTiles(claimer.hand, tile, 3);
        claimer.melds.push({
          type: 'MING_GANG',
          tiles: [tile, tile, tile, tile],
          claimedTile: tile,
          fromPlayer,
        });
        this.state.currentPlayer = claimer.id;
        this.drawReplacementFromTail(claimer.id);
      } else {
        removeTiles(claimer.hand, tile, 2);
        claimer.melds.push({
          type: 'PENG',
          tiles: [tile, tile, tile],
          claimedTile: tile,
          fromPlayer,
        });
        this.state.currentPlayer = claimer.id;
        this.state.afterKongDraw = false;
        this.state.lastDrawnTile = null;
        this.state.isLastTileTurn = false;
      }
      return;
    }

    // Priority 3: CHI
    const chiAction = orderedRespondents
      .map((pid) => submitted[pid]!)
      .find((a): a is Extract<Action, { type: 'CHI' }> => a.type === 'CHI');

    if (chiAction) {
      this.state.pendingResponse = null;
      this.state.phase = 'PLAYING';
      const claimer = this.state.players[chiAction.playerId];

      // Pop the claimed tile from discarder's discard pile
      this.state.players[fromPlayer].discards.pop();

      // Update feedMatrix[feeder][receiver]
      this.state.feedMatrix[fromPlayer][claimer.id] += 1;
      claimer.missedHuTiles = [];
      this.state.isFirstRoundIntact = false;
      this.state.afterFlowerDraw = false;

      let removedClaimed = false;
      for (const t of chiAction.meldTiles) {
        if (t === tile && !removedClaimed) {
          removedClaimed = true;
          continue;
        }
        removeOneTile(claimer.hand, t);
      }

      claimer.melds.push({
        type: 'CHI',
        tiles: [...chiAction.meldTiles],
        claimedTile: tile,
        fromPlayer,
      });

      this.state.currentPlayer = claimer.id;
      this.state.afterKongDraw = false;
      this.state.lastDrawnTile = null;
      this.state.isLastTileTurn = false;
      return;
    }

    // All PASS
    this.state.pendingResponse = null;
    this.state.phase = 'PLAYING';

    if (trigger === 'BU_GANG') {
      // Nobody robbed the kong; kong player draws replacement from tail
      this.state.currentPlayer = fromPlayer;
      this.drawReplacementFromTail(fromPlayer);
    } else {
      const next = nextPlayer(fromPlayer);
      this.state.currentPlayer = next;
      this.drawFromHead(next);
    }
  }

  private settleWinners(
    winnerInputs: Array<{
      winnerId: PlayerId;
      winType: WinType;
      winningTile: TileKind;
      fromPlayer: PlayerId;
    }>,
  ): void {
    const scoreDeltas: [number, number, number, number] = [0, 0, 0, 0];
    const winners: WinnerSettlement[] = [];

    for (const input of winnerInputs) {
      const { winnerId, winType, winningTile, fromPlayer } = input;
      const player = this.state.players[winnerId];
      const concealedTiles =
        winType === 'ZIMO' ? [...player.hand] : sortTiles([...player.hand, winningTile]);

      const score = evaluateWinningHand({
        concealedTiles,
        melds: player.melds,
        flowers: player.flowers,
        winningTile,
        winType,
        seatWind: player.seatWind,
        roundWind: this.state.config.roundWind,
        isAfterKong: winType === 'ZIMO' && this.state.afterKongDraw,
        isAfterFlowerDraw: winType === 'ZIMO' && this.state.afterFlowerDraw,
        isLastTile: this.state.isLastTileTurn,
        isTianHu: this.isTianHu(winnerId, winType),
        isDiHu: this.isDiHu(winnerId, winType),
        allowSevenPairs: this.state.config.allowSevenPairs,
        scoring: this.state.config.scoring,
      });

      if (!score) {
        throw new Error(`Invalid winning hand during settlement for player ${winnerId}`);
      }

      const pts = score.cappedTotal;
      const payments: [number, number, number, number] = [0, 0, 0, 0];
      const isQiangGangBaoPei = winType === 'QIANG_GANG';

      // Check 承包 (Cheng Bao): only when chengBaoThreshold > 0
      let chengBaoPayer: PlayerId | null = null;
      if (this.state.config.chengBaoThreshold > 0) {
        for (const candidate of ALL_PLAYERS) {
          if (
            candidate !== winnerId &&
            this.state.feedMatrix[candidate][winnerId] >= this.state.config.chengBaoThreshold
          ) {
            chengBaoPayer = candidate;
            break;
          }
        }
      }

      if (isQiangGangBaoPei) {
        // 抢杠胡: 开杠者包赔三家
        payments[winnerId] += 3 * pts;
        payments[fromPlayer] -= 3 * pts;
      } else if (chengBaoPayer !== null) {
        // 承包: 喂牌达3次者独自赔付三家
        payments[winnerId] += 3 * pts;
        payments[chengBaoPayer] -= 3 * pts;
      } else if (winType === 'ZIMO') {
        // 普通自摸: 其余三家各付 pts
        for (const pid of ALL_PLAYERS) {
          if (pid !== winnerId) {
            payments[pid] -= pts;
            payments[winnerId] += pts;
          }
        }
      } else {
        // 普通点炮: 点炮者赔付
        const total = pts * this.state.config.scoring.dianPaoMultiplier;
        payments[winnerId] += total;
        payments[fromPlayer] -= total;
      }

      for (const pid of ALL_PLAYERS) {
        scoreDeltas[pid] += payments[pid];
      }

      winners.push({
        winnerId,
        winType,
        winningTile,
        fromPlayer,
        score,
        chengBaoPayer,
        isQiangGangBaoPei,
        payments,
      });
    }

    this.state.phase = 'FINISHED';
    this.state.pendingResponse = null;
    this.state.result = {
      isDraw: false,
      winners,
      scoreDeltas,
    };
  }

  private finishAsDraw(): void {
    this.state.phase = 'FINISHED';
    this.state.pendingResponse = null;
    this.state.result = {
      isDraw: true,
      winners: [],
      scoreDeltas: [0, 0, 0, 0],
    };
  }

  /**
   * Builds a strictly isolated, JSON-serializable observation for the specified player.
   * All hidden information (other players' hands, concealed kong tiles, undrawn wall tiles) is stripped.
   */
  public getObservation(playerId: PlayerId): PlayerObservation {
    const me = this.state.players[playerId];
    const publicPlayers = this.state.players.map((p): PublicPlayerView => {
      const publicMelds: PublicMeld[] = p.melds.map((m) => {
        if (m.type === 'AN_GANG' && p.id !== playerId) {
          return {
            type: 'AN_GANG',
            tiles: [-1, -1, -1, -1],
            claimedTile: -1,
            fromPlayer: m.fromPlayer,
          };
        }
        return {
          type: m.type,
          tiles: [...m.tiles],
          claimedTile: m.claimedTile,
          fromPlayer: m.fromPlayer,
        };
      });

      return {
        id: p.id,
        seatWind: p.seatWind,
        handCount: p.hand.length,
        melds: publicMelds,
        flowers: [...p.flowers],
        discards: [...p.discards],
      };
    }) as [PublicPlayerView, PublicPlayerView, PublicPlayerView, PublicPlayerView];

    const { initialWall: _omitted, ...publicConfig } = this.state.config;

    return {
      observerId: playerId,
      phase: this.state.phase,
      turn: this.state.turn,
      dealerId: this.state.config.dealerId,
      roundWind: this.state.config.roundWind,
      currentPlayer: this.state.currentPlayer,
      remainingWallCount: this.drawableCount(),
      myHand: [...me.hand],
      myLastDrawnTile:
        this.state.currentPlayer === playerId && this.state.phase === 'PLAYING'
          ? this.state.lastDrawnTile
          : null,
      myMissedHuTiles: [...me.missedHuTiles],
      players: publicPlayers,
      feedMatrix: [
        [...this.state.feedMatrix[0]] as [number, number, number, number],
        [...this.state.feedMatrix[1]] as [number, number, number, number],
        [...this.state.feedMatrix[2]] as [number, number, number, number],
        [...this.state.feedMatrix[3]] as [number, number, number, number],
      ],
      lastAction: this.state.lastAction ? cloneJson(this.state.lastAction) : null,
      pendingTile: this.state.pendingResponse ? this.state.pendingResponse.tile : null,
      pendingFromPlayer: this.state.pendingResponse
        ? this.state.pendingResponse.fromPlayer
        : null,
      pendingTrigger: this.state.pendingResponse
        ? this.state.pendingResponse.trigger
        : null,
      result: this.state.result ? cloneJson(this.state.result) : null,
      config: cloneJson(publicConfig),
    };
  }
}
