import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import { createLanServer, type LanServerHandle } from '../server/index.js';
import { isLanAddress } from '../server/net-utils.js';
import type {
  BootstrapResponse,
  LoginResponseBody,
  RoomRules,
  ServerToClientMessage,
} from '../src/shared/protocol.js';

function createWsClient(
  url: string,
  headers?: Record<string, string>,
): Promise<{
  ws: WebSocket;
  nextMessage: (predicate?: (m: ServerToClientMessage) => boolean) => Promise<ServerToClientMessage>;
  close: () => Promise<void>;
}> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url, { headers });
    const queue: ServerToClientMessage[] = [];
    const waiters: Array<{
      predicate?: (m: ServerToClientMessage) => boolean;
      resolve: (m: ServerToClientMessage) => void;
    }> = [];

    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString('utf-8')) as ServerToClientMessage;
      const idx = waiters.findIndex((w) => !w.predicate || w.predicate(msg));
      if (idx !== -1) {
        const waiter = waiters.splice(idx, 1)[0]!;
        waiter.resolve(msg);
      } else {
        queue.push(msg);
      }
    });

    ws.on('open', () => {
      resolve({
        ws,
        nextMessage: (predicate) => {
          const idx = queue.findIndex((m) => !predicate || predicate(m));
          if (idx !== -1) {
            return Promise.resolve(queue.splice(idx, 1)[0]!);
          }
          return new Promise((res, rej) => {
            const timer = setTimeout(() => rej(new Error('WS message timeout')), 4000);
            waiters.push({
              predicate,
              resolve: (m) => {
                clearTimeout(timer);
                res(m);
              },
            });
          });
        },
        close: () =>
          new Promise((res) => {
            if (ws.readyState === WebSocket.CLOSED) return res();
            ws.once('close', () => res());
            ws.close();
          }),
      });
    });

    ws.on('error', reject);
  });
}

const DEFAULT_RULES: RoomRules = {
  aiDifficulty: 'normal',
  totalJiangs: 1,
  allowChi: true,
  enableSeatFlower: false,
  minDianPaoFlowers: 3,
  maxFlowers: 30,
};

describe('LAN server, auth, AppData persistence, and refresh-rejoin', () => {
  const handles: LanServerHandle[] = [];
  const tempDirs: string[] = [];

  afterEach(async () => {
    delete process.env.CSMJ_ALLOW_TEST_IP_HEADER;
    while (handles.length > 0) {
      await handles.pop()!.close();
    }
    while (tempDirs.length > 0) {
      fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
    }
  });

  it('correctly distinguishes private LAN IPs from public internet IPs', () => {
    expect(isLanAddress('127.0.0.1')).toBe(true);
    expect(isLanAddress('::1')).toBe(true);
    expect(isLanAddress('::ffff:192.168.1.25')).toBe(true);
    expect(isLanAddress('10.0.0.8')).toBe(true);
    expect(isLanAddress('172.16.4.2')).toBe(true);
    expect(isLanAddress('172.31.255.1')).toBe(true);

    expect(isLanAddress('8.8.8.8')).toBe(false);
    expect(isLanAddress('114.114.114.114')).toBe(false);
    expect(isLanAddress('172.32.0.1')).toBe(false);
    expect(isLanAddress('192.169.1.1')).toBe(false);
  });

  it('validates access code, registers/authenticates phone & wechat accounts in AppData, and blocks public IP multiplayer', async () => {
    process.env.CSMJ_ALLOW_TEST_IP_HEADER = '1';
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'csmj-appdata-'));
    tempDirs.push(dataDir);

    const handle = await createLanServer({
      port: 0,
      host: '127.0.0.1',
      dataDir,
      accessCode: 'TEST888',
      aiDelayMs: 10,
    });
    handles.push(handle);

    const baseUrl = `http://127.0.0.1:${handle.port}`;

    // 1. Bootstrap reports lanAllowed=true for LAN IP and false for public IP
    const lanBoot = (await (await fetch(`${baseUrl}/api/bootstrap`)).json()) as BootstrapResponse;
    expect(lanBoot.lanServerOnline).toBe(true);
    expect(lanBoot.lanAllowed).toBe(true);

    const pubBoot = (await (
      await fetch(`${baseUrl}/api/bootstrap`, { headers: { 'x-test-client-ip': '8.8.8.8' } })
    ).json()) as BootstrapResponse;
    expect(pubBoot.lanAllowed).toBe(false);

    // 2. Wrong access code rejected
    const badCode = (await (
      await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessCode: 'WRONG',
          authType: 'phone',
          identifier: '13800138000',
          nickname: '张三',
          password: 'pass1234',
        }),
      })
    ).json()) as LoginResponseBody;
    expect(badCode.ok).toBe(false);

    // 3. First login registers account and writes AppData files
    const reg = (await (
      await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessCode: 'TEST888',
          authType: 'phone',
          identifier: '13800138000',
          nickname: '常熟老张',
          password: 'pass1234',
        }),
      })
    ).json()) as LoginResponseBody;
    expect(reg.ok).toBe(true);
    expect(reg.isNewAccount).toBe(true);
    expect(reg.profile?.nickname).toBe('常熟老张');
    expect(fs.existsSync(path.join(dataDir, 'lan-config.json'))).toBe(true);
    expect(fs.existsSync(path.join(dataDir, 'players.json'))).toBe(true);

    // 4. Wrong password on existing account rejected
    const badPass = (await (
      await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessCode: 'TEST888',
          authType: 'phone',
          identifier: '13800138000',
          nickname: '常熟老张',
          password: 'wrongpass',
        }),
      })
    ).json()) as LoginResponseBody;
    expect(badPass.ok).toBe(false);

    // 5. Public IP WebSocket connection rejected with LAN_ONLY
    const pubWs = await createWsClient(`ws://127.0.0.1:${handle.port}/ws`, {
      'x-test-client-ip': '8.8.8.8',
    });
    const errMsg = await pubWs.nextMessage((m) => m.type === 'ERROR');
    expect(errMsg.type === 'ERROR' && errMsg.code).toBe('LAN_ONLY');
    await pubWs.close();
  });

  it('supports 2-player LAN room + AI backfill and seamless refresh-rejoin without losing seat', async () => {
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'csmj-lan-'));
    tempDirs.push(dataDir);

    const handle = await createLanServer({
      port: 0,
      host: '127.0.0.1',
      dataDir,
      accessCode: 'CSMJ888',
      aiDelayMs: 10,
    });
    handles.push(handle);

    const baseUrl = `http://127.0.0.1:${handle.port}`;
    const wsUrl = `ws://127.0.0.1:${handle.port}/ws`;

    const p1Login = (await (
      await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessCode: 'CSMJ888',
          authType: 'phone',
          identifier: '13900001111',
          nickname: '房主甲',
          password: '1234',
        }),
      })
    ).json()) as LoginResponseBody;

    const p2Login = (await (
      await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessCode: 'CSMJ888',
          authType: 'wechat',
          identifier: 'wx_friend_b',
          nickname: '牌友乙',
          password: '5678',
        }),
      })
    ).json()) as LoginResponseBody;

    const c1 = await createWsClient(wsUrl);
    const c2 = await createWsClient(wsUrl);

    c1.ws.send(JSON.stringify({ type: 'AUTH', token: p1Login.token }));
    await c1.nextMessage((m) => m.type === 'AUTH_OK');
    c2.ws.send(JSON.stringify({ type: 'AUTH', token: p2Login.token }));
    await c2.nextMessage((m) => m.type === 'AUTH_OK');

    // Host creates room
    c1.ws.send(JSON.stringify({ type: 'CREATE_ROOM', rules: DEFAULT_RULES }));
    const created = await c1.nextMessage((m) => m.type === 'ROOM_STATE');
    expect(created.type).toBe('ROOM_STATE');
    const roomId = created.type === 'ROOM_STATE' ? created.lobby.roomId : '';
    expect(roomId).toMatch(/^\d{4}$/);

    // Player 2 joins room
    c2.ws.send(JSON.stringify({ type: 'JOIN_ROOM', roomId }));
    const p2Room = await c2.nextMessage((m) => m.type === 'ROOM_STATE');
    expect(p2Room.type === 'ROOM_STATE' && p2Room.mySeat).toBe(1);

    // Host starts match (seats 0 & 1 human, seats 2 & 3 AI)
    c1.ws.send(JSON.stringify({ type: 'START_MATCH' }));
    const snap1 = await c1.nextMessage((m) => m.type === 'GAME_SNAPSHOT');
    const snap2 = await c2.nextMessage((m) => m.type === 'GAME_SNAPSHOT');
    expect(snap1.type === 'GAME_SNAPSHOT' && snap1.snapshot.mySeat).toBe(0);
    expect(snap2.type === 'GAME_SNAPSHOT' && snap2.snapshot.mySeat).toBe(1);
    if (snap1.type === 'GAME_SNAPSHOT' && snap2.type === 'GAME_SNAPSHOT') {
      // Security check: each player only receives their own hand, never fullState while PLAYING
      expect(snap1.snapshot.fullState).toBeNull();
      expect(snap2.snapshot.fullState).toBeNull();
      expect(snap1.snapshot.observation.observerId).toBe(0);
      expect(snap2.snapshot.observation.observerId).toBe(1);
    }

    // Simulate Player 2 accidental page refresh: close socket and reconnect with same token + REJOIN_ROOM
    await c2.close();
    const c2Rejoined = await createWsClient(wsUrl);
    c2Rejoined.ws.send(JSON.stringify({ type: 'AUTH', token: p2Login.token }));
    const authOk = await c2Rejoined.nextMessage((m) => m.type === 'AUTH_OK');
    expect(authOk.type === 'AUTH_OK' && authOk.activeRoomId).toBe(roomId);

    c2Rejoined.ws.send(JSON.stringify({ type: 'REJOIN_ROOM', roomId }));
    const restoredSnap = await c2Rejoined.nextMessage((m) => m.type === 'GAME_SNAPSHOT');
    expect(restoredSnap.type === 'GAME_SNAPSHOT' && restoredSnap.snapshot.mySeat).toBe(1);
    if (restoredSnap.type === 'GAME_SNAPSHOT') {
      expect(restoredSnap.snapshot.lobby.seats[1].connected).toBe(true);
      expect(restoredSnap.snapshot.observation.myHand.length).toBeGreaterThanOrEqual(13);
    }

    await c1.close();
    await c2Rejoined.close();
  });
});
