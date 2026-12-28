export type PlayerId = 0 | 1 | 2 | 3;

export type WindIndex = 0 | 1 | 2 | 3; // 0: East, 1: South, 2: West, 3: North

/**
 * Compact integer tile kind (0..41):
 * - 0..8:   1-9 Wan (万)
 * - 9..17:  1-9 Tiao (条)
 * - 18..26: 1-9 Tong (筒)
 * - 27..30: East, South, West, North (东南西北)
 * - 31..33: Zhong, Fa, Bai (中发白)
 * - 34..37: Spring, Summer, Autumn, Winter (春夏秋冬)
 * - 38..41: Plum, Orchid, Bamboo, Chrysanthemum (梅兰竹菊)
 */
export type TileKind = number;

export type Suit = 'wan' | 'tiao' | 'tong' | 'wind' | 'dragon' | 'flower';

export type MeldType = 'CHI' | 'PENG' | 'MING_GANG' | 'AN_GANG' | 'BU_GANG';

export interface Meld {
  type: MeldType;
  tiles: TileKind[];
  claimedTile: TileKind;
  fromPlayer: PlayerId;
}

export type WinType = 'ZIMO' | 'DIAN_PAO' | 'QIANG_GANG';

export type Action =
  | { type: 'DISCARD'; playerId: PlayerId; tile: TileKind }
  | {
      type: 'CHI';
      playerId: PlayerId;
      tile: TileKind;
      meldTiles: [TileKind, TileKind, TileKind];
    }
  | { type: 'PENG'; playerId: PlayerId; tile: TileKind }
  | { type: 'MING_GANG'; playerId: PlayerId; tile: TileKind }
  | { type: 'AN_GANG'; playerId: PlayerId; tile: TileKind }
  | { type: 'BU_GANG'; playerId: PlayerId; tile: TileKind }
  | { type: 'HU'; playerId: PlayerId; tile: TileKind; winType: WinType }
  | { type: 'PASS'; playerId: PlayerId };

export type ActionType = Action['type'];

export type GamePhase = 'PLAYING' | 'WAITING_RESPONSE' | 'FINISHED';

export type ResponseTrigger = 'DISCARD' | 'BU_GANG';

export interface ScoringConfig {
  baseFlower: number;
  flowerTileValue: number;
  enableSeatFlower: boolean;
  seatFlowerValue: number;
  dragonMingKe: number;
  dragonAnKe: number;
  dragonMingGang: number;
  dragonAnGang: number;
  windMingKe: number;
  windAnKe: number;
  windMingGang: number;
  windAnGang: number;
  onlySeatOrRoundWind: boolean;
  normalMingGang: number;
  normalAnGang: number;
  menQingFlower: number;
  ziMoFlower: number;
  duiDuiHuFlower: number;
  hunYiSeFlower: number;
  qingYiSeFlower: number;
  qiDuiFlower: number;
  daDiaoCheFlower: number;
  gangShangKaiHuaFlower: number;
  haiDiLaoYueFlower: number;
  /** Bonus flowers for winning on a flower-replacement draw (补花胡/花开). */
  flowerDrawWinFlower: number;
  /** Bonus flowers for single wait (嵌张/边张/单吊). */
  duTingFlower: number;
  /** Bonus flowers for collecting all 4 seasons (春夏秋冬), all 4 plants (梅兰竹菊), or all 4 白板. */
  fourFlowerSetBonus: number;
  /** Bonus flowers for 天胡 (dealer wins on opening hand). */
  tianHuFlower: number;
  /** Bonus flowers for 地胡 (non-dealer wins on first draw with no melds). */
  diHuFlower: number;
  /** Maximum flower cap (<= 0 means unlimited). */
  maxFlowers: number;
  /** Minimum threshold flowers (excluding 底花 & 自摸) required to win by DIAN_PAO/QIANG_GANG (default 3: 三花冲). */
  minDianPaoFlowers: number;
  /** Minimum threshold flowers (excluding 底花 & 自摸) required to win by ZIMO when NOT MenQing (default 2: 两花自摸; 门清无花也可自摸). */
  minZiMoFlowers: number;
  /** Multiplier for normal DIAN_PAO loser payment (default 1; ZIMO/ChengBao/QiangGang = 3). */
  dianPaoMultiplier: number;
}

export interface EloAssistConfig {
  /** Whether ELO-based luck assist for winless/losing players is enabled (never penalizes winners). */
  enabled: boolean;
  /** Cumulative session scores [p0, p1, p2, p3] before this hand (negative = losing). */
  playerScores: [number, number, number, number];
  /** Consecutive winless hands [p0, p1, p2, p3] before this hand (resets to 0 when player wins). */
  noWinStreaks: [number, number, number, number];
  /** Number of consecutive winless hands before gentle assist activates (default 4). */
  streakThreshold: number;
  /** Initial boost probability when hitting `streakThreshold` (default 0.05 = 5%). */
  baseBoostProb: number;
  /** Exponential growth multiplier per extra winless hand (default 1.28). */
  expGrowthRate: number;
  /** Loss deficit threshold (positive flowers, default 20) for a small secondary assist bump. */
  lossThreshold: number;
  /** Hard upper cap on per-draw boost probability [0..1] (default 0.14 = 14%). */
  maxBoostProb: number;
  /** Upcoming wall window inspected when assist triggers (default 4: subtle 1-3 turn nudge). */
  lookaheadDepth: number;
}

export interface GameConfig {
  seed: number;
  dealerId: PlayerId;
  roundWind: WindIndex;
  allowChi: boolean;
  allowMultiHu: boolean;
  /** Whether Seven Pairs (七对) is allowed (false in authentic Changshu Mahjong). */
  allowSevenPairs: boolean;
  /** Whether same-round missed-hu lock (漏胡) is enforced (false by default: passing does not lock out winning on the same tile). */
  enableMissedHu: boolean;
  chengBaoThreshold: number;
  deadWallReserve: number;
  scoring: ScoringConfig;
  eloAssist: EloAssistConfig;
  /** Optional predetermined wall (index 0 = wall head, last index = wall tail) for tests/replays. */
  initialWall?: TileKind[];
}

export type PartialGameConfig = Omit<Partial<GameConfig>, 'scoring' | 'eloAssist'> & {
  scoring?: Partial<ScoringConfig>;
  eloAssist?: Partial<EloAssistConfig>;
};

export interface ScoreItem {
  code: string;
  name: string;
  flowers: number;
}

export interface ScoreBreakdown {
  items: ScoreItem[];
  /** Total flowers excluding 底花 and 自摸, used for 起胡门槛 (两花自摸三花冲). */
  thresholdFlowers: number;
  rawTotal: number;
  cappedTotal: number;
  isMenQing: boolean;
  patterns: string[];
}

export interface WinnerSettlement {
  winnerId: PlayerId;
  winType: WinType;
  winningTile: TileKind;
  fromPlayer: PlayerId;
  score: ScoreBreakdown;
  chengBaoPayer: PlayerId | null;
  isQiangGangBaoPei: boolean;
  payments: [number, number, number, number];
}

export interface GameResult {
  isDraw: boolean;
  winners: WinnerSettlement[];
  scoreDeltas: [number, number, number, number];
}

export interface PlayerState {
  id: PlayerId;
  seatWind: WindIndex;
  hand: TileKind[];
  melds: Meld[];
  flowers: TileKind[];
  discards: TileKind[];
  missedHuTiles: TileKind[];
}

export interface PendingResponseState {
  trigger: ResponseTrigger;
  tile: TileKind;
  fromPlayer: PlayerId;
  /** Players who still need to submit a response action. */
  pendingPlayers: PlayerId[];
  /** Legal actions per eligible player at the start of the response window. */
  legalByPlayer: Record<number, Action[]>;
  /** Submitted response action per player. */
  submitted: Record<number, Action>;
}

export interface GameState {
  config: GameConfig;
  phase: GamePhase;
  turn: number;
  currentPlayer: PlayerId;
  wall: TileKind[];
  players: [PlayerState, PlayerState, PlayerState, PlayerState];
  /** feedMatrix[feeder][receiver] = count of CHI/PENG/MING_GANG fed by feeder to receiver. */
  feedMatrix: [
    [number, number, number, number],
    [number, number, number, number],
    [number, number, number, number],
    [number, number, number, number],
  ];
  /** True when the current player just drew a replacement tile after a Kong (including chained flower replacements). */
  afterKongDraw: boolean;
  /** True when the current turn's draw involved at least one flower replacement (补花胡). */
  afterFlowerDraw: boolean;
  /** True when no player has claimed any meld yet (used for 地胡). */
  isFirstRoundIntact: boolean;
  /** True when the current turn's draw emptied the drawable wall (for 海底捞月). */
  isLastTileTurn: boolean;
  /** The tile just drawn on the current turn (null after chi/peng or after discard). */
  lastDrawnTile: TileKind | null;
  lastAction: Action | null;
  pendingResponse: PendingResponseState | null;
  result: GameResult | null;
  actionHistory: Action[];
}

export interface PublicMeld {
  type: MeldType;
  /** For opponent's AN_GANG, tiles are masked as [-1, -1, -1, -1]. */
  tiles: TileKind[];
  claimedTile: TileKind;
  fromPlayer: PlayerId;
}

export interface PublicPlayerView {
  id: PlayerId;
  seatWind: WindIndex;
  handCount: number;
  melds: PublicMeld[];
  flowers: TileKind[];
  discards: TileKind[];
}

export interface PlayerObservation {
  observerId: PlayerId;
  phase: GamePhase;
  turn: number;
  dealerId: PlayerId;
  roundWind: WindIndex;
  currentPlayer: PlayerId;
  remainingWallCount: number;
  myHand: TileKind[];
  /** The tile just drawn by the observer on their active turn (null after CHI/PENG or on other turns). */
  myLastDrawnTile: TileKind | null;
  myMissedHuTiles: TileKind[];
  players: [PublicPlayerView, PublicPlayerView, PublicPlayerView, PublicPlayerView];
  feedMatrix: [
    [number, number, number, number],
    [number, number, number, number],
    [number, number, number, number],
    [number, number, number, number],
  ];
  lastAction: Action | null;
  pendingTile: TileKind | null;
  pendingFromPlayer: PlayerId | null;
  pendingTrigger: ResponseTrigger | null;
  result: GameResult | null;
  config: Omit<GameConfig, 'initialWall'>;
}

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  baseFlower: 1,
  flowerTileValue: 1,
  enableSeatFlower: false,
  seatFlowerValue: 2,
  dragonMingKe: 1,
  dragonAnKe: 2,
  dragonMingGang: 3,
  dragonAnGang: 4,
  windMingKe: 1,
  windAnKe: 2,
  windMingGang: 3,
  windAnGang: 4,
  onlySeatOrRoundWind: false,
  normalMingGang: 1,
  normalAnGang: 2,
  menQingFlower: 1,
  ziMoFlower: 1,
  duiDuiHuFlower: 5,
  hunYiSeFlower: 5,
  qingYiSeFlower: 10,
  qiDuiFlower: 5,
  daDiaoCheFlower: 5,
  gangShangKaiHuaFlower: 5,
  haiDiLaoYueFlower: 5,
  flowerDrawWinFlower: 1,
  duTingFlower: 1,
  fourFlowerSetBonus: 2,
  tianHuFlower: 10,
  diHuFlower: 10,
  maxFlowers: 30,
  minDianPaoFlowers: 3,
  minZiMoFlowers: 2,
  dianPaoMultiplier: 1,
};

export const DEFAULT_ELO_ASSIST_CONFIG: EloAssistConfig = {
  enabled: true,
  playerScores: [0, 0, 0, 0],
  noWinStreaks: [0, 0, 0, 0],
  streakThreshold: 4,
  baseBoostProb: 0.05,
  expGrowthRate: 1.28,
  lossThreshold: 20,
  maxBoostProb: 0.14,
  lookaheadDepth: 4,
};

export const DEFAULT_GAME_CONFIG: GameConfig = {
  seed: 42,
  dealerId: 0,
  roundWind: 0,
  allowChi: true,
  allowMultiHu: true,
  allowSevenPairs: false,
  enableMissedHu: false,
  chengBaoThreshold: 0,
  deadWallReserve: 0,
  scoring: DEFAULT_SCORING_CONFIG,
  eloAssist: DEFAULT_ELO_ASSIST_CONFIG,
};
