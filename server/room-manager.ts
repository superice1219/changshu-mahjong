import type { WebSocket } from 'ws';
import { AI_DIFFICULTY_LABELS, createAiAgent } from '../src/ai/difficulty.js';
import type { IAgent } from '../src/ai/agent.js';
import { GameEngine } from '../src/core/engine.js';
import type { Action, GameResult, GameState, PartialGameConfig, PlayerId } from '../src/core/types.js';
import type {
  LanGameSnapshot,
  LanVfxEvent,
  PlayerProfile,
  RoomLobbyState,
  RoomRules,
  RoomSeatInfo,
  ServerToClientMessage,
} from '../src/shared/protocol.js';
import { MatchProgress, type HandRotationOutcome } from '../src/web/match-progress.js';
import type { AppDataStore } from './store.js';

interface LanRoom {
  roomId: string;
  hostPlayerId: string;
  phase: RoomLobbyState['phase'];
  rules: RoomRules;
  seats: [RoomSeatInfo, RoomSeatInfo, RoomSeatInfo, RoomSeatInfo];
  aiAgents: [IAgent | null, IAgent | null, IAgent | null, IAgent | null];
  engine: GameEngine | null;
  matchProgress: MatchProgress | null;
  sessionScores: [number, number, number, number];
  noWinStreaks: [number, number, number, number];
  lastResult: GameResult | null;
  lastRotation: HandRotationOutcome | null;
  aiTimer: NodeJS.Timeout | null;
  runToken: number;
}

export class LanRoomManager {
  private readonly store: AppDataStore;
  private readonly aiDelayMs: number;
  private readonly rooms = new Map<string, LanRoom>();
  private readonly playerToRoom = new Map<string, string>();
  private readonly sockets = new Map<string, WebSocket>();

  public constructor(store: AppDataStore, options: { aiDelayMs?: number } = {}) {
    this.store = store;
    this.aiDelayMs = options.aiDelayMs ?? 520;
  }

  public registerSocket(playerId: string, ws: WebSocket): void {
    const prev = this.sockets.get(playerId);
    if (prev && prev !== ws && prev.readyState === prev.OPEN) {
      prev.close(4001, 'Replaced by newer connection');
    }
    this.sockets.set(playerId, ws);

    const activeRoomId = this.playerToRoom.get(playerId);
    if (activeRoomId) {
      const room = this.rooms.get(activeRoomId);
      if (room) {
        const seat = room.seats.find((s) => s.playerId === playerId);
        if (seat) {
          seat.connected = true;
        }
      }
    }
  }

  public handleDisconnect(playerId: string, ws: WebSocket): void {
    if (this.sockets.get(playerId) !== ws) return;
    this.sockets.delete(playerId);

    const roomId = this.playerToRoom.get(playerId);
    if (!roomId) return;
    const room = this.rooms.get(roomId);
    if (!room) return;

    const seat = room.seats.find((s) => s.playerId === playerId);
    if (seat) {
      seat.connected = false;
      this.broadcastRoomState(room);
    }
  }

  public getActiveRoomId(playerId: string): string | null {
    const roomId = this.playerToRoom.get(playerId);
    if (!roomId) return null;
    return this.rooms.has(roomId) ? roomId : null;
  }

  private send(playerId: string, msg: ServerToClientMessage): void {
    const ws = this.sockets.get(playerId);
    if (ws && ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }

  private generateRoomId(): string {
    for (let i = 0; i < 100; i++) {
      const code = String(1000 + Math.floor(Math.random() * 9000));
      if (!this.rooms.has(code)) return code;
    }
    return String(Date.now() % 10000).padStart(4, '0');
  }

  private toLobbyState(room: LanRoom): RoomLobbyState {
    return {
      roomId: room.roomId,
      hostPlayerId: room.hostPlayerId,
      phase: room.phase,
      rules: { ...room.rules },
      seats: room.seats.map((s) => ({ ...s })) as RoomLobbyState['seats'],
      sessionScores: [...room.sessionScores] as [number, number, number, number],
    };
  }

  private broadcastRoomState(room: LanRoom): void {
    const lobby = this.toLobbyState(room);
    for (const seat of room.seats) {
      if (!seat.isAi && seat.playerId) {
        this.send(seat.playerId, {
          type: 'ROOM_STATE',
          lobby,
          mySeat: seat.seatId,
        });
      }
    }
  }

  private buildSnapshotForSeat(
    room: LanRoom,
    seatId: PlayerId,
    vfxEvents: LanVfxEvent[],
  ): LanGameSnapshot | null {
    if (!room.engine || !room.matchProgress) return null;
    const isFinished = room.engine.isFinished();
    return {
      roomId: room.roomId,
      mySeat: seatId,
      lobby: this.toLobbyState(room),
      observation: room.engine.getObservation(seatId),
      fullState: isFinished ? room.engine.getState() : null,
      legalActions: isFinished ? [] : room.engine.getLegalActions(seatId),
      matchProgress: room.matchProgress.getSnapshot(),
      result: room.lastResult,
      rotation: room.lastRotation,
      vfxEvents,
    };
  }

  private broadcastGameSnapshot(room: LanRoom, vfxEvents: LanVfxEvent[]): void {
    for (const seat of room.seats) {
      if (!seat.isAi && seat.playerId) {
        const snapshot = this.buildSnapshotForSeat(room, seat.seatId, vfxEvents);
        if (snapshot) {
          this.send(seat.playerId, { type: 'GAME_SNAPSHOT', snapshot });
        }
      }
    }
  }

  public createRoom(profile: PlayerProfile, rules: RoomRules): void {
    // If already in a room, leave it cleanly first
    if (this.playerToRoom.has(profile.playerId)) {
      this.leaveRoom(profile.playerId);
    }

    const roomId = this.generateRoomId();
    const aiLabel = AI_DIFFICULTY_LABELS[rules.aiDifficulty];

    const seats: [RoomSeatInfo, RoomSeatInfo, RoomSeatInfo, RoomSeatInfo] = [
      {
        seatId: 0,
        isAi: false,
        playerId: profile.playerId,
        nickname: profile.nickname,
        connected: true,
        isHost: true,
      },
      {
        seatId: 1,
        isAi: true,
        playerId: null,
        nickname: `${aiLabel} AI（空位可加入）`,
        connected: true,
        isHost: false,
      },
      {
        seatId: 2,
        isAi: true,
        playerId: null,
        nickname: `${aiLabel} AI（空位可加入）`,
        connected: true,
        isHost: false,
      },
      {
        seatId: 3,
        isAi: true,
        playerId: null,
        nickname: `${aiLabel} AI（空位可加入）`,
        connected: true,
        isHost: false,
      },
    ];

    const room: LanRoom = {
      roomId,
      hostPlayerId: profile.playerId,
      phase: 'LOBBY',
      rules: { ...rules },
      seats,
      aiAgents: [null, null, null, null],
      engine: null,
      matchProgress: null,
      sessionScores: [0, 0, 0, 0],
      noWinStreaks: [0, 0, 0, 0],
      lastResult: null,
      lastRotation: null,
      aiTimer: null,
      runToken: 0,
    };

    this.rooms.set(roomId, room);
    this.playerToRoom.set(profile.playerId, roomId);
    this.broadcastRoomState(room);
  }

  public joinRoom(profile: PlayerProfile, roomId: string): void {
    const cleanRoomId = roomId.trim();
    const room = this.rooms.get(cleanRoomId);
    if (!room) {
      this.send(profile.playerId, {
        type: 'ERROR',
        code: 'ROOM_NOT_FOUND',
        message: `未找到房间 ${cleanRoomId}，请核对 4 位房间号`,
      });
      return;
    }

    // Already seated in this room -> rejoin seamlessly
    const existingSeat = room.seats.find((s) => s.playerId === profile.playerId);
    if (existingSeat) {
      this.rejoinRoom(profile, cleanRoomId);
      return;
    }

    if (room.phase !== 'LOBBY') {
      this.send(profile.playerId, {
        type: 'ERROR',
        code: 'ROOM_ALREADY_STARTED',
        message: '该房间已开局，无法中途加入新玩家',
      });
      return;
    }

    const emptySeat = room.seats.find((s) => s.isAi && s.playerId === null);
    if (!emptySeat) {
      this.send(profile.playerId, {
        type: 'ERROR',
        code: 'ROOM_FULL',
        message: '该房间已满 4 人',
      });
      return;
    }

    // Leave previous room if any
    if (this.playerToRoom.has(profile.playerId)) {
      this.leaveRoom(profile.playerId);
    }

    emptySeat.isAi = false;
    emptySeat.playerId = profile.playerId;
    emptySeat.nickname = profile.nickname;
    emptySeat.connected = true;
    emptySeat.isHost = false;

    this.playerToRoom.set(profile.playerId, cleanRoomId);
    this.broadcastRoomState(room);
  }

  public rejoinRoom(profile: PlayerProfile, roomId: string): void {
    const cleanRoomId = roomId.trim();
    const room = this.rooms.get(cleanRoomId);
    if (!room) {
      this.playerToRoom.delete(profile.playerId);
      this.send(profile.playerId, {
        type: 'ROOM_LEFT',
        reason: '原房间已结束或不存在',
      });
      return;
    }

    const seat = room.seats.find((s) => s.playerId === profile.playerId);
    if (!seat) {
      this.send(profile.playerId, {
        type: 'ROOM_LEFT',
        reason: '你当前不在该房间座位中',
      });
      return;
    }

    seat.connected = true;
    seat.nickname = profile.nickname;
    this.playerToRoom.set(profile.playerId, cleanRoomId);
    this.broadcastRoomState(room);

    if (room.engine && room.matchProgress) {
      const snap = this.buildSnapshotForSeat(room, seat.seatId, []);
      if (snap) {
        this.send(profile.playerId, { type: 'GAME_SNAPSHOT', snapshot: snap });
      }
    }
  }

  public leaveRoom(playerId: string): void {
    const roomId = this.playerToRoom.get(playerId);
    if (!roomId) {
      this.send(playerId, { type: 'ROOM_LEFT' });
      return;
    }
    const room = this.rooms.get(roomId);
    this.playerToRoom.delete(playerId);

    if (!room) {
      this.send(playerId, { type: 'ROOM_LEFT' });
      return;
    }

    const seat = room.seats.find((s) => s.playerId === playerId);
    if (seat) {
      const aiLabel = AI_DIFFICULTY_LABELS[room.rules.aiDifficulty];
      seat.isAi = true;
      seat.playerId = null;
      seat.nickname =
        room.phase === 'LOBBY' ? `${aiLabel} AI（空位可加入）` : `${aiLabel} AI（托管）`;
      seat.connected = true;
      seat.isHost = false;

      if (room.phase !== 'LOBBY') {
        room.aiAgents[seat.seatId] = createAiAgent(room.rules.aiDifficulty, {
          name: `${aiLabel}-AI-${seat.seatId}`,
          seed: (Date.now() + seat.seatId * 997) >>> 0,
          useOnnx: false,
        });
      }
    }

    this.send(playerId, { type: 'ROOM_LEFT' });

    const remainingHumans = room.seats.filter((s) => !s.isAi && s.playerId !== null);
    if (remainingHumans.length === 0) {
      this.clearAiTimer(room);
      this.rooms.delete(roomId);
      return;
    }

    if (room.hostPlayerId === playerId) {
      const nextHost = remainingHumans[0]!;
      room.hostPlayerId = nextHost.playerId!;
      nextHost.isHost = true;
    }

    this.broadcastRoomState(room);
    if (room.phase === 'PLAYING') {
      this.scheduleAiIfNeeded(room);
    }
  }

  public startMatch(playerId: string): void {
    const roomId = this.playerToRoom.get(playerId);
    if (!roomId) return;
    const room = this.rooms.get(roomId);
    if (!room) return;

    if (room.hostPlayerId !== playerId) {
      this.send(playerId, {
        type: 'ERROR',
        code: 'NOT_HOST',
        message: '只有房主可以开始对局',
      });
      return;
    }

    const aiLabel = AI_DIFFICULTY_LABELS[room.rules.aiDifficulty];
    const baseSeed = (Date.now() ^ 0x5f3759df) >>> 0;

    for (const seat of room.seats) {
      if (seat.isAi) {
        seat.nickname = `${aiLabel} AI-${seat.seatId}`;
        room.aiAgents[seat.seatId] = createAiAgent(room.rules.aiDifficulty, {
          name: seat.nickname,
          seed: baseSeed + seat.seatId * 31,
          useOnnx: false,
        });
      } else {
        room.aiAgents[seat.seatId] = null;
      }
    }

    const initialDealer = MatchProgress.pickRandomDealer();
    room.matchProgress = new MatchProgress(room.rules.totalJiangs, initialDealer);
    room.sessionScores = [0, 0, 0, 0];
    room.noWinStreaks = [0, 0, 0, 0];
    this.startHand(room, true);
  }

  public nextRound(playerId: string): void {
    const roomId = this.playerToRoom.get(playerId);
    if (!roomId) return;
    const room = this.rooms.get(roomId);
    if (!room) return;

    if (room.phase === 'MATCH_FINISHED') {
      if (room.hostPlayerId === playerId) {
        this.startMatch(playerId);
      }
      return;
    }

    if (room.phase === 'HAND_RESULT') {
      this.startHand(room, false);
    }
  }

  private startHand(room: LanRoom, isFirstHandOfMatch: boolean): void {
    if (!room.matchProgress) return;
    this.clearAiTimer(room);
    room.runToken += 1;
    room.lastResult = null;
    room.lastRotation = null;
    room.phase = 'PLAYING';

    const snap = room.matchProgress.startNextHand();
    const config: PartialGameConfig = {
      seed: (Date.now() ^ (snap.handNumber * 2654435761)) >>> 0,
      dealerId: snap.currentDealerId,
      roundWind: snap.roundWind,
      allowChi: room.rules.allowChi,
      allowMultiHu: true,
      scoring: {
        enableSeatFlower: room.rules.enableSeatFlower,
        minDianPaoFlowers: room.rules.minDianPaoFlowers,
        maxFlowers: room.rules.maxFlowers,
      },
      eloAssist: {
        playerScores: [...room.sessionScores] as [number, number, number, number],
        noWinStreaks: [...room.noWinStreaks] as [number, number, number, number],
      },
    };

    room.engine = GameEngine.createGame(config);

    const vfxEvents: LanVfxEvent[] = [];
    if (isFirstHandOfMatch) {
      const dealerName = room.seats[snap.currentDealerId]!.nickname;
      vfxEvents.push({
        kind: 'DEALER_SET',
        seatId: 'center',
        label: `定庄：${dealerName}`,
        variant: 'flower',
      });
    }

    const initState = room.engine.getState();
    for (let pid = 0; pid < 4; pid++) {
      const flowers = initState.players[pid]!.flowers;
      if (flowers.length > 0) {
        vfxEvents.push({
          kind: 'FLOWER',
          seatId: pid as PlayerId,
          label: `补花 +${flowers.length}`,
          variant: 'flower',
          flowerTiles: [...flowers],
        });
      }
    }

    this.broadcastGameSnapshot(room, vfxEvents);
    this.scheduleAiIfNeeded(room);
  }

  public handlePlayerAction(playerId: string, action: Action): void {
    const roomId = this.playerToRoom.get(playerId);
    if (!roomId) return;
    const room = this.rooms.get(roomId);
    if (!room || !room.engine || room.phase !== 'PLAYING') return;

    const seat = room.seats.find((s) => s.playerId === playerId);
    if (!seat) return;

    const authoritativeAction: Action = {
      ...action,
      playerId: seat.seatId,
    };

    try {
      this.applyAction(room, authoritativeAction);
    } catch (err) {
      this.send(playerId, {
        type: 'ERROR',
        code: 'ILLEGAL_ACTION',
        message: err instanceof Error ? err.message : '操作无效，已同步最新牌局',
      });
      const snap = this.buildSnapshotForSeat(room, seat.seatId, []);
      if (snap) {
        this.send(playerId, { type: 'GAME_SNAPSHOT', snapshot: snap });
      }
    }
  }

  private applyAction(room: LanRoom, action: Action): void {
    if (!room.engine || !room.matchProgress) return;
    const prevState = room.engine.getState();
    const nextState = room.engine.step(action);
    const vfxEvents = this.collectVfxEvents(action, prevState, nextState);

    if (room.engine.isFinished()) {
      this.clearAiTimer(room);
      const result = room.engine.getResult()!;
      const winnerSet = new Set(result.winners.map((w) => w.winnerId));
      for (const i of [0, 1, 2, 3] as const) {
        room.sessionScores[i] += result.scoreDeltas[i];
        if (winnerSet.has(i)) {
          room.noWinStreaks[i] = 0;
        } else {
          room.noWinStreaks[i] += 1;
        }
      }

      const rotation = room.matchProgress.recordHandResult(result);
      room.lastResult = result;
      room.lastRotation = rotation;
      room.phase = rotation.matchFinished ? 'MATCH_FINISHED' : 'HAND_RESULT';

      this.store.recordHandResult({
        roomId: room.roomId,
        handNumber: room.matchProgress.getSnapshot().handNumber,
        result,
        seatInfos: room.seats.map((s) => ({
          seatId: s.seatId,
          playerId: s.playerId,
          nickname: s.nickname,
          isAi: s.isAi,
        })),
      });

      this.broadcastGameSnapshot(room, vfxEvents);
      return;
    }

    this.broadcastGameSnapshot(room, vfxEvents);
    this.scheduleAiIfNeeded(room);
  }

  private collectVfxEvents(action: Action, prev: GameState, next: GameState): LanVfxEvent[] {
    const events: LanVfxEvent[] = [];

    if (action.type === 'DISCARD') {
      events.push({
        kind: 'ACTION',
        seatId: action.playerId,
        label: '',
        variant: 'action',
        actionType: 'DISCARD',
      });
    } else if (action.type === 'CHI') {
      events.push({
        kind: 'ACTION',
        seatId: action.playerId,
        label: '吃',
        variant: 'action',
        actionType: 'CHI',
      });
    } else if (action.type === 'PENG') {
      events.push({
        kind: 'ACTION',
        seatId: action.playerId,
        label: '碰',
        variant: 'action',
        actionType: 'PENG',
      });
    } else if (
      action.type === 'MING_GANG' ||
      action.type === 'AN_GANG' ||
      action.type === 'BU_GANG'
    ) {
      const label =
        action.type === 'AN_GANG' ? '暗杠' : action.type === 'BU_GANG' ? '补杠' : '杠';
      events.push({
        kind: 'ACTION',
        seatId: action.playerId,
        label,
        variant: 'action',
        actionType: action.type,
      });
    } else if (action.type === 'HU') {
      const label =
        action.winType === 'ZIMO'
          ? '自摸'
          : action.winType === 'QIANG_GANG'
            ? '抢杠胡'
            : '胡';
      events.push({
        kind: 'ACTION',
        seatId: action.playerId,
        label,
        variant: 'hu',
        actionType: 'HU',
        winType: action.winType,
      });
    }

    for (let pid = 0; pid < 4; pid++) {
      const oldLen = prev.players[pid]!.flowers.length;
      const newFlowers = next.players[pid]!.flowers;
      if (newFlowers.length > oldLen) {
        events.push({
          kind: 'FLOWER',
          seatId: pid as PlayerId,
          label: `补花 +${newFlowers.length - oldLen}`,
          variant: 'flower',
          flowerTiles: newFlowers.slice(oldLen),
        });
      }
    }

    const threshold = next.config.chengBaoThreshold;
    if (threshold > 0) {
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          const prevCount = prev.feedMatrix[a]![b]!;
          const nextCount = next.feedMatrix[a]![b]!;
          if (nextCount > prevCount && nextCount === threshold) {
            events.push({
              kind: 'CHENGBAO',
              seatId: 'center',
              label: '承包锁定',
              variant: 'chengbao',
            });
          }
        }
      }
    }

    return events;
  }

  private clearAiTimer(room: LanRoom): void {
    if (room.aiTimer) {
      clearTimeout(room.aiTimer);
      room.aiTimer = null;
    }
  }

  private scheduleAiIfNeeded(room: LanRoom): void {
    if (!room.engine || room.engine.isFinished() || room.phase !== 'PLAYING') return;
    const activePlayers = room.engine.getActivePlayers();
    const aiSeat = activePlayers.find((pid) => room.seats[pid]!.isAi && room.aiAgents[pid] !== null);
    if (aiSeat === undefined) return;

    const aiAgent = room.aiAgents[aiSeat]!;
    const token = room.runToken;
    this.clearAiTimer(room);

    room.aiTimer = setTimeout(() => {
      void (async () => {
        if (token !== room.runToken || !room.engine || room.engine.isFinished()) return;
        const legal = room.engine.getLegalActions(aiSeat);
        if (legal.length === 0) return;
        const obs = room.engine.getObservation(aiSeat);
        const chosen = await aiAgent.chooseAction(obs, legal);
        if (token !== room.runToken || !room.engine || room.engine.isFinished()) return;
        this.applyAction(room, chosen);
      })();
    }, this.aiDelayMs);
  }

  public dispose(): void {
    for (const room of this.rooms.values()) {
      this.clearAiTimer(room);
    }
    this.rooms.clear();
    this.playerToRoom.clear();
    this.sockets.clear();
  }
}
