import type { AiDifficulty } from '../ai/difficulty.js';
import type {
  Action,
  GameResult,
  GameState,
  PlayerId,
  PlayerObservation,
  TileKind,
} from '../core/types.js';
import type { HandRotationOutcome, MatchProgressSnapshot } from '../web/match-progress.js';

export const DEFAULT_ACCESS_CODE = 'CSMJ888';

export type AuthType = 'phone' | 'wechat';

export interface PlayerProfile {
  playerId: string;
  authType: AuthType;
  identifier: string;
  nickname: string;
  gamesPlayed: number;
  wins: number;
  totalScore: number;
  createdAt: string;
  lastLoginAt: string;
}

export interface SessionInfo {
  token: string;
  accessCode: string;
  profile: PlayerProfile;
  /** True when authenticated against the LAN server; false when in local static mode. */
  isServerBacked: boolean;
}

export interface BootstrapResponse {
  lanServerOnline: boolean;
  lanAllowed: boolean;
  clientIp: string;
  serverUrls: string[];
  accessCodeRequired: boolean;
}

export interface LoginRequestBody {
  accessCode: string;
  authType: AuthType;
  identifier: string;
  nickname: string;
  password: string;
}

export interface LoginResponseBody {
  ok: boolean;
  error?: string;
  isNewAccount?: boolean;
  token?: string;
  profile?: PlayerProfile;
  lanAllowed?: boolean;
}

export interface RoomRules {
  aiDifficulty: AiDifficulty;
  totalJiangs: number;
  allowChi: boolean;
  enableSeatFlower: boolean;
  minDianPaoFlowers: number;
  maxFlowers: number;
}

export interface RoomSeatInfo {
  seatId: PlayerId;
  isAi: boolean;
  playerId: string | null;
  nickname: string;
  connected: boolean;
  isHost: boolean;
}

export interface RoomLobbyState {
  roomId: string;
  hostPlayerId: string;
  phase: 'LOBBY' | 'PLAYING' | 'HAND_RESULT' | 'MATCH_FINISHED';
  rules: RoomRules;
  seats: [RoomSeatInfo, RoomSeatInfo, RoomSeatInfo, RoomSeatInfo];
  sessionScores: [number, number, number, number];
}

export interface LanVfxEvent {
  kind: 'ACTION' | 'FLOWER' | 'CHENGBAO' | 'DEALER_SET';
  seatId: PlayerId | 'center';
  label: string;
  variant: 'action' | 'hu' | 'flower' | 'chengbao';
  actionType?: Action['type'];
  winType?: 'ZIMO' | 'DIAN_PAO' | 'QIANG_GANG';
  flowerTiles?: TileKind[];
}

export interface LanGameSnapshot {
  roomId: string;
  mySeat: PlayerId;
  lobby: RoomLobbyState;
  observation: PlayerObservation;
  fullState: GameState | null;
  legalActions: Action[];
  matchProgress: MatchProgressSnapshot;
  result: GameResult | null;
  rotation: HandRotationOutcome | null;
  vfxEvents: LanVfxEvent[];
}

export type ClientToServerMessage =
  | { type: 'AUTH'; token: string }
  | { type: 'CREATE_ROOM'; rules: RoomRules }
  | { type: 'JOIN_ROOM'; roomId: string }
  | { type: 'REJOIN_ROOM'; roomId: string }
  | { type: 'LEAVE_ROOM' }
  | { type: 'START_MATCH' }
  | { type: 'PLAYER_ACTION'; action: Action }
  | { type: 'NEXT_ROUND' }
  | { type: 'PING' };

export type ServerToClientMessage =
  | { type: 'AUTH_OK'; profile: PlayerProfile; activeRoomId: string | null }
  | { type: 'ERROR'; code: string; message: string }
  | { type: 'ROOM_STATE'; lobby: RoomLobbyState; mySeat: PlayerId }
  | { type: 'GAME_SNAPSHOT'; snapshot: LanGameSnapshot }
  | { type: 'ROOM_LEFT'; reason?: string }
  | { type: 'PONG' };
