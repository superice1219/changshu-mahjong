import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { GameResult, PlayerId } from '../src/core/types.js';
import {
  DEFAULT_ACCESS_CODE,
  type AuthType,
  type LoginRequestBody,
  type LoginResponseBody,
  type PlayerProfile,
} from '../src/shared/protocol.js';

export interface LanServerConfig {
  accessCode: string;
  port: number;
}

interface StoredPlayerRecord extends PlayerProfile {
  passwordSalt: string;
  passwordHash: string;
  tokens: string[];
}

export interface MatchHandRecord {
  id: string;
  roomId: string;
  playedAt: string;
  handNumber: number;
  isDraw: boolean;
  players: Array<{
    seatId: PlayerId;
    playerId: string | null;
    nickname: string;
    isAi: boolean;
    scoreDelta: number;
  }>;
  winners: Array<{
    seatId: PlayerId;
    playerId: string | null;
    nickname: string;
    winType: 'ZIMO' | 'DIAN_PAO' | 'QIANG_GANG';
    flowers: number;
  }>;
}

export function resolveAppDataDir(): string {
  if (process.env.CSMJ_DATA_DIR && process.env.CSMJ_DATA_DIR.trim()) {
    return path.resolve(process.env.CSMJ_DATA_DIR.trim());
  }
  if (process.platform === 'win32' && process.env.APPDATA) {
    return path.join(process.env.APPDATA, 'ChangshuMahjong');
  }
  return path.join(os.homedir(), '.changshu-mahjong');
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function computePlayerId(authType: AuthType, normalizedIdentifier: string): string {
  return crypto
    .createHash('sha256')
    .update(`${authType}:${normalizedIdentifier}`)
    .digest('hex')
    .slice(0, 16);
}

function toPublicProfile(rec: StoredPlayerRecord): PlayerProfile {
  return {
    playerId: rec.playerId,
    authType: rec.authType,
    identifier: rec.identifier,
    nickname: rec.nickname,
    gamesPlayed: rec.gamesPlayed,
    wins: rec.wins,
    totalScore: rec.totalScore,
    createdAt: rec.createdAt,
    lastLoginAt: rec.lastLoginAt,
  };
}

/**
 * Persists LAN config, player credentials/stats, and match history under OS AppData
 * (`%APPDATA%\ChangshuMahjong` on Windows).
 */
export class AppDataStore {
  public readonly dataDir: string;
  private readonly configPath: string;
  private readonly playersPath: string;
  private readonly recordsPath: string;

  private config: LanServerConfig;
  private players: Map<string, StoredPlayerRecord> = new Map();
  private tokenIndex: Map<string, string> = new Map();
  private records: MatchHandRecord[] = [];

  public constructor(customDir?: string, initialAccessCode?: string) {
    this.dataDir = customDir ? path.resolve(customDir) : resolveAppDataDir();
    fs.mkdirSync(this.dataDir, { recursive: true });

    this.configPath = path.join(this.dataDir, 'lan-config.json');
    this.playersPath = path.join(this.dataDir, 'players.json');
    this.recordsPath = path.join(this.dataDir, 'records.json');

    this.config = this.loadOrInitConfig(initialAccessCode);
    this.loadPlayers();
    this.loadRecords();
  }

  private loadOrInitConfig(initialAccessCode?: string): LanServerConfig {
    let loaded: Partial<LanServerConfig> = {};
    if (fs.existsSync(this.configPath)) {
      try {
        loaded = JSON.parse(fs.readFileSync(this.configPath, 'utf-8')) as Partial<LanServerConfig>;
      } catch {
        loaded = {};
      }
    }

    const accessCode =
      (initialAccessCode && initialAccessCode.trim()) ||
      (process.env.LAN_ACCESS_CODE && process.env.LAN_ACCESS_CODE.trim()) ||
      (loaded.accessCode && loaded.accessCode.trim()) ||
      DEFAULT_ACCESS_CODE;
    const port =
      Number(process.env.PORT) ||
      (typeof loaded.port === 'number' && loaded.port > 0 ? loaded.port : 3000);

    const cfg: LanServerConfig = { accessCode, port };
    if (!fs.existsSync(this.configPath)) {
      this.writeJsonAtomic(this.configPath, cfg);
    }
    return cfg;
  }

  private loadPlayers(): void {
    if (!fs.existsSync(this.playersPath)) return;
    try {
      const list = JSON.parse(fs.readFileSync(this.playersPath, 'utf-8')) as StoredPlayerRecord[];
      if (Array.isArray(list)) {
        for (const rec of list) {
          if (!rec || !rec.playerId) continue;
          this.players.set(rec.playerId, rec);
          for (const t of rec.tokens ?? []) {
            this.tokenIndex.set(t, rec.playerId);
          }
        }
      }
    } catch {
      this.players.clear();
      this.tokenIndex.clear();
    }
  }

  private loadRecords(): void {
    if (!fs.existsSync(this.recordsPath)) return;
    try {
      const list = JSON.parse(fs.readFileSync(this.recordsPath, 'utf-8')) as MatchHandRecord[];
      if (Array.isArray(list)) {
        this.records = list;
      }
    } catch {
      this.records = [];
    }
  }

  private writeJsonAtomic(filePath: string, data: unknown): void {
    const tmpPath = `${filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmpPath, filePath);
  }

  private savePlayers(): void {
    this.writeJsonAtomic(this.playersPath, Array.from(this.players.values()));
  }

  private saveRecords(): void {
    this.writeJsonAtomic(this.recordsPath, this.records);
  }

  public getConfig(): LanServerConfig {
    return { ...this.config };
  }

  public verifyAccessCode(code: string): boolean {
    return code.trim().toLowerCase() === this.config.accessCode.trim().toLowerCase();
  }

  public loginOrRegister(body: LoginRequestBody, lanAllowed: boolean): LoginResponseBody {
    const accessCode = (body.accessCode ?? '').trim();
    if (!this.verifyAccessCode(accessCode)) {
      return { ok: false, error: '访问码错误，请联系房主获取正确访问码' };
    }

    const authType: AuthType = body.authType === 'wechat' ? 'wechat' : 'phone';
    const rawIdentifier = (body.identifier ?? '').trim();
    if (authType === 'phone') {
      if (!/^1[3-9]\d{9}$/.test(rawIdentifier)) {
        return { ok: false, error: '请输入有效的 11 位中国大陆手机号' };
      }
    } else if (rawIdentifier.length < 2 || rawIdentifier.length > 32) {
      return { ok: false, error: '请输入 2~32 位微信号或微信名' };
    }

    const password = (body.password ?? '').trim();
    if (password.length < 4 || password.length > 32) {
      return { ok: false, error: '请设置 4~32 位个人密码（用于识别本人身份）' };
    }

    const nickname = (body.nickname ?? '').trim();
    const normalizedId = authType === 'phone' ? rawIdentifier : rawIdentifier.toLowerCase();
    const playerId = computePlayerId(authType, normalizedId);
    const nowIso = new Date().toISOString();

    const existing = this.players.get(playerId);
    if (existing) {
      if (!verifyPassword(password, existing.passwordSalt, existing.passwordHash)) {
        return { ok: false, error: '该账号已存在但密码不正确，请重试' };
      }
      if (nickname.length > 0) {
        existing.nickname = nickname.slice(0, 16);
      }
      existing.lastLoginAt = nowIso;
      const token = crypto.randomBytes(24).toString('hex');
      existing.tokens = [...existing.tokens.slice(-4), token];
      this.tokenIndex.set(token, playerId);
      this.savePlayers();
      return {
        ok: true,
        isNewAccount: false,
        token,
        profile: toPublicProfile(existing),
        lanAllowed,
      };
    }

    const finalNickname =
      nickname.length > 0
        ? nickname.slice(0, 16)
        : authType === 'phone'
          ? `牌友${rawIdentifier.slice(-4)}`
          : rawIdentifier.slice(0, 16);

    const salt = crypto.randomBytes(16).toString('hex');
    const token = crypto.randomBytes(24).toString('hex');
    const newRec: StoredPlayerRecord = {
      playerId,
      authType,
      identifier: rawIdentifier,
      nickname: finalNickname,
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
      tokens: [token],
      gamesPlayed: 0,
      wins: 0,
      totalScore: 0,
      createdAt: nowIso,
      lastLoginAt: nowIso,
    };

    this.players.set(playerId, newRec);
    this.tokenIndex.set(token, playerId);
    this.savePlayers();

    return {
      ok: true,
      isNewAccount: true,
      token,
      profile: toPublicProfile(newRec),
      lanAllowed,
    };
  }

  public verifyToken(token: string | null | undefined): PlayerProfile | null {
    if (!token) return null;
    const playerId = this.tokenIndex.get(token);
    if (!playerId) return null;
    const rec = this.players.get(playerId);
    return rec ? toPublicProfile(rec) : null;
  }

  public revokeToken(token: string | null | undefined): void {
    if (!token) return;
    const playerId = this.tokenIndex.get(token);
    if (!playerId) return;
    this.tokenIndex.delete(token);
    const rec = this.players.get(playerId);
    if (rec) {
      rec.tokens = rec.tokens.filter((t) => t !== token);
      this.savePlayers();
    }
  }

  public recordHandResult(params: {
    roomId: string;
    handNumber: number;
    result: GameResult;
    seatInfos: ReadonlyArray<{
      seatId: PlayerId;
      playerId: string | null;
      nickname: string;
      isAi: boolean;
    }>;
  }): MatchHandRecord {
    const winnerSet = new Set(params.result.winners.map((w) => w.winnerId));

    const record: MatchHandRecord = {
      id: `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      roomId: params.roomId,
      playedAt: new Date().toISOString(),
      handNumber: params.handNumber,
      isDraw: params.result.isDraw,
      players: params.seatInfos.map((s) => ({
        seatId: s.seatId,
        playerId: s.playerId,
        nickname: s.nickname,
        isAi: s.isAi,
        scoreDelta: params.result.scoreDeltas[s.seatId],
      })),
      winners: params.result.winners.map((w) => {
        const seat = params.seatInfos[w.winnerId]!;
        return {
          seatId: w.winnerId,
          playerId: seat.playerId,
          nickname: seat.nickname,
          winType: w.winType,
          flowers: w.score.cappedTotal,
        };
      }),
    };

    this.records.push(record);
    this.saveRecords();

    let dirtyPlayers = false;
    for (const s of params.seatInfos) {
      if (!s.isAi && s.playerId) {
        const rec = this.players.get(s.playerId);
        if (rec) {
          rec.gamesPlayed += 1;
          if (winnerSet.has(s.seatId)) {
            rec.wins += 1;
          }
          rec.totalScore += params.result.scoreDeltas[s.seatId];
          dirtyPlayers = true;
        }
      }
    }
    if (dirtyPlayers) {
      this.savePlayers();
    }

    return record;
  }

  public getRecords(): readonly MatchHandRecord[] {
    return this.records;
  }
}
