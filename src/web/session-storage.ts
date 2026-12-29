import type { GameState } from '../core/types.js';
import {
  DEFAULT_ACCESS_CODE,
  type AuthType,
  type LoginRequestBody,
  type LoginResponseBody,
  type PlayerProfile,
  type SessionInfo,
} from '../shared/protocol.js';
import type { MatchProgressSnapshot } from './match-progress.js';
import type { RoomSettings } from './game-controller.js';

const SESSION_COOKIE_NAME = 'csmj_session';
const LAN_ROOM_COOKIE_NAME = 'csmj_lan_room';
const LOCAL_ACCOUNTS_KEY = 'csmj_local_accounts_v1';
const SOLO_SNAPSHOT_KEY = 'csmj_solo_snapshot_v1';
const COOKIE_MAX_AGE_SEC = 30 * 24 * 60 * 60;

export interface SoloMatchSnapshot {
  version: 1;
  playerId: string;
  settings: RoomSettings;
  engineState: GameState;
  matchProgress: MatchProgressSnapshot;
  sessionScores: [number, number, number, number];
  noWinStreaks: [number, number, number, number];
  savedAt: number;
}

interface LocalStoredAccount extends PlayerProfile {
  passwordHash: string;
}

export function setCookie(name: string, value: string, maxAgeSec = COOKIE_MAX_AGE_SEC): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSec}; SameSite=Lax`;
}

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const parts = document.cookie ? document.cookie.split(';') : [];
  for (const part of parts) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq);
    if (key === name) {
      try {
        return decodeURIComponent(trimmed.slice(eq + 1));
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function saveSessionCookie(session: SessionInfo): void {
  setCookie(SESSION_COOKIE_NAME, JSON.stringify(session));
}

export function loadSessionCookie(): SessionInfo | null {
  const raw = getCookie(SESSION_COOKIE_NAME);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SessionInfo;
    if (!parsed || !parsed.token || !parsed.profile?.playerId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSessionCookie(): void {
  deleteCookie(SESSION_COOKIE_NAME);
}

export function saveLanRoomCookie(roomId: string, playerId: string): void {
  setCookie(LAN_ROOM_COOKIE_NAME, JSON.stringify({ roomId, playerId }), 12 * 60 * 60);
}

export function loadLanRoomCookie(playerId: string): string | null {
  const raw = getCookie(LAN_ROOM_COOKIE_NAME);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { roomId?: string; playerId?: string };
    if (parsed.playerId === playerId && typeof parsed.roomId === 'string' && parsed.roomId) {
      return parsed.roomId;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearLanRoomCookie(): void {
  deleteCookie(LAN_ROOM_COOKIE_NAME);
}

function stableHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function getStaticAccessCode(): string {
  const envCode = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_ACCESS_CODE;
  return (envCode && envCode.trim()) || DEFAULT_ACCESS_CODE;
}

/**
 * Local static-site login fallback when the LAN server is not present (e.g. GitHub Pages).
 * Verifies the access code and stores local nickname/password identity for single-player AI mode.
 */
export function localLoginOrRegister(body: LoginRequestBody): LoginResponseBody {
  const expectedCode = getStaticAccessCode();
  if ((body.accessCode ?? '').trim().toLowerCase() !== expectedCode.toLowerCase()) {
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

  const normalizedId = authType === 'phone' ? rawIdentifier : rawIdentifier.toLowerCase();
  const playerId = stableHash(`${authType}:${normalizedId}`);
  const passHash = stableHash(`csmj-salt:${playerId}:${password}`);
  const nowIso = new Date().toISOString();

  let accounts: Record<string, LocalStoredAccount> = {};
  try {
    const raw = window.localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (raw) accounts = JSON.parse(raw) as Record<string, LocalStoredAccount>;
  } catch {
    accounts = {};
  }

  const existing = accounts[playerId];
  const nickname = (body.nickname ?? '').trim();
  const token = `local_${stableHash(`${playerId}:${Date.now()}:${Math.random()}`)}`;

  if (existing) {
    if (existing.passwordHash !== passHash) {
      return { ok: false, error: '该账号已存在但密码不正确，请重试' };
    }
    if (nickname.length > 0) {
      existing.nickname = nickname.slice(0, 16);
    }
    existing.lastLoginAt = nowIso;
    try {
      window.localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // ignore storage quota errors
    }
    const { passwordHash: _ignored, ...profile } = existing;
    return {
      ok: true,
      isNewAccount: false,
      token,
      profile,
      lanAllowed: false,
    };
  }

  const finalNickname =
    nickname.length > 0
      ? nickname.slice(0, 16)
      : authType === 'phone'
        ? `牌友${rawIdentifier.slice(-4)}`
        : rawIdentifier.slice(0, 16);

  const newAccount: LocalStoredAccount = {
    playerId,
    authType,
    identifier: rawIdentifier,
    nickname: finalNickname,
    passwordHash: passHash,
    gamesPlayed: 0,
    wins: 0,
    totalScore: 0,
    createdAt: nowIso,
    lastLoginAt: nowIso,
  };

  accounts[playerId] = newAccount;
  try {
    window.localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }

  const { passwordHash: _ignored, ...profile } = newAccount;
  return {
    ok: true,
    isNewAccount: true,
    token,
    profile,
    lanAllowed: false,
  };
}

export function saveSoloSnapshot(snapshot: SoloMatchSnapshot): void {
  try {
    window.localStorage.setItem(SOLO_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSoloSnapshot(playerId: string): SoloMatchSnapshot | null {
  try {
    const raw = window.localStorage.getItem(SOLO_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SoloMatchSnapshot;
    if (
      !parsed ||
      parsed.version !== 1 ||
      parsed.playerId !== playerId ||
      !parsed.engineState ||
      !parsed.matchProgress
    ) {
      return null;
    }
    // Expire snapshots older than 24 hours
    if (Date.now() - parsed.savedAt > 24 * 60 * 60 * 1000) {
      clearSoloSnapshot();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSoloSnapshot(): void {
  try {
    window.localStorage.removeItem(SOLO_SNAPSHOT_KEY);
  } catch {
    // ignore
  }
}
