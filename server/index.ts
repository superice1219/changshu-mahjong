import fs from 'node:fs';
import http, { type IncomingMessage, type ServerResponse } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, type WebSocket } from 'ws';
import type {
  BootstrapResponse,
  ClientToServerMessage,
  LoginRequestBody,
  PlayerProfile,
} from '../src/shared/protocol.js';
import { getLocalLanIpv4List, getRequestClientIp, isLanAddress } from './net-utils.js';
import { LanRoomManager } from './room-manager.js';
import { AppDataStore } from './store.js';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.onnx': 'application/octet-stream',
  '.wasm': 'application/wasm',
};

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

function readJsonBody<T>(req: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > 1024 * 64) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw ? (JSON.parse(raw) as T) : ({} as T));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function extractBearerToken(req: IncomingMessage): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie;
  if (typeof cookieHeader === 'string') {
    const pairs = cookieHeader.split(';');
    for (const pair of pairs) {
      const [k, ...rest] = pair.trim().split('=');
      if (k === 'csmj_session') {
        try {
          const decoded = JSON.parse(decodeURIComponent(rest.join('='))) as { token?: string };
          if (decoded.token) return decoded.token;
        } catch {
          // ignore malformed cookie
        }
      }
    }
  }
  return null;
}

export interface CreateLanServerOptions {
  port?: number;
  host?: string;
  dataDir?: string;
  accessCode?: string;
  distDir?: string;
  aiDelayMs?: number;
}

export interface LanServerHandle {
  server: http.Server;
  wss: WebSocketServer;
  store: AppDataStore;
  roomManager: LanRoomManager;
  port: number;
  close: () => Promise<void>;
}

export async function createLanServer(
  options: CreateLanServerOptions = {},
): Promise<LanServerHandle> {
  const store = new AppDataStore(options.dataDir, options.accessCode);
  const cfg = store.getConfig();
  const port = options.port ?? cfg.port;
  const host = options.host ?? '0.0.0.0';
  const distDir = options.distDir ?? path.resolve(process.cwd(), 'dist');
  const roomManager = new LanRoomManager(store, { aiDelayMs: options.aiDelayMs });

  const server = http.createServer((req, res) => {
    void (async () => {
      const urlObj = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
      const pathname = urlObj.pathname;
      const clientIp = getRequestClientIp(req);
      const lanAllowed = isLanAddress(clientIp);

      if (pathname === '/api/bootstrap' && req.method === 'GET') {
        const lanIps = getLocalLanIpv4List();
        const actualPort = (server.address() as { port?: number } | null)?.port ?? port;
        const payload: BootstrapResponse = {
          lanServerOnline: true,
          lanAllowed,
          clientIp,
          serverUrls: lanIps.map((ip) => `http://${ip}:${actualPort}`),
          accessCodeRequired: true,
        };
        sendJson(res, 200, payload);
        return;
      }

      if (pathname === '/api/login' && req.method === 'POST') {
        try {
          const body = await readJsonBody<LoginRequestBody>(req);
          const result = store.loginOrRegister(body, lanAllowed);
          sendJson(res, result.ok ? 200 : 401, result);
        } catch {
          sendJson(res, 400, { ok: false, error: '请求格式错误' });
        }
        return;
      }

      if (pathname === '/api/me' && req.method === 'GET') {
        const token = extractBearerToken(req);
        const profile = store.verifyToken(token);
        if (!profile) {
          sendJson(res, 401, { ok: false, error: '登录已失效' });
          return;
        }
        sendJson(res, 200, {
          ok: true,
          profile,
          lanAllowed,
          activeRoomId: lanAllowed ? roomManager.getActiveRoomId(profile.playerId) : null,
        });
        return;
      }

      if (pathname === '/api/logout' && req.method === 'POST') {
        const token = extractBearerToken(req);
        store.revokeToken(token);
        sendJson(res, 200, { ok: true });
        return;
      }

      // Serve static files from dist/
      if (req.method === 'GET' || req.method === 'HEAD') {
        const safeRel = path
          .normalize(pathname === '/' ? '/index.html' : pathname)
          .replace(/^(\.\.[/\\])+/, '');
        let filePath = path.join(distDir, safeRel);
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          filePath = path.join(distDir, 'index.html');
        }
        if (fs.existsSync(filePath)) {
          const ext = path.extname(filePath).toLowerCase();
          res.writeHead(200, {
            'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
          });
          if (req.method === 'HEAD') {
            res.end();
          } else {
            fs.createReadStream(filePath).pipe(res);
          }
          return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('前端尚未构建，请先运行 npm run build');
        return;
      }

      res.writeHead(404);
      res.end();
    })();
  });

  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    const clientIp = getRequestClientIp(req);
    if (!isLanAddress(clientIp)) {
      ws.send(
        JSON.stringify({
          type: 'ERROR',
          code: 'LAN_ONLY',
          message: '局域网联机仅限同一局域网内连接，公网访问请使用单机 AI 模式',
        }),
      );
      ws.close(4003, 'LAN only');
      return;
    }

    let authedProfile: PlayerProfile | null = null;

    ws.on('message', (raw) => {
      let msg: ClientToServerMessage;
      try {
        msg = JSON.parse(raw.toString('utf-8')) as ClientToServerMessage;
      } catch {
        return;
      }

      if (msg.type === 'PING') {
        ws.send(JSON.stringify({ type: 'PONG' }));
        return;
      }

      if (msg.type === 'AUTH') {
        const profile = store.verifyToken(msg.token);
        if (!profile) {
          ws.send(
            JSON.stringify({
              type: 'ERROR',
              code: 'UNAUTHORIZED',
              message: '登录凭证无效，请重新登录',
            }),
          );
          return;
        }
        authedProfile = profile;
        roomManager.registerSocket(profile.playerId, ws);
        ws.send(
          JSON.stringify({
            type: 'AUTH_OK',
            profile,
            activeRoomId: roomManager.getActiveRoomId(profile.playerId),
          }),
        );
        return;
      }

      if (!authedProfile) {
        ws.send(
          JSON.stringify({
            type: 'ERROR',
            code: 'NOT_AUTHENTICATED',
            message: '请先完成身份验证',
          }),
        );
        return;
      }

      switch (msg.type) {
        case 'CREATE_ROOM':
          roomManager.createRoom(authedProfile, msg.rules);
          break;
        case 'JOIN_ROOM':
          roomManager.joinRoom(authedProfile, msg.roomId);
          break;
        case 'REJOIN_ROOM':
          roomManager.rejoinRoom(authedProfile, msg.roomId);
          break;
        case 'LEAVE_ROOM':
          roomManager.leaveRoom(authedProfile.playerId);
          break;
        case 'START_MATCH':
          roomManager.startMatch(authedProfile.playerId);
          break;
        case 'PLAYER_ACTION':
          roomManager.handlePlayerAction(authedProfile.playerId, msg.action);
          break;
        case 'NEXT_ROUND':
          roomManager.nextRound(authedProfile.playerId);
          break;
      }
    });

    ws.on('close', () => {
      if (authedProfile) {
        roomManager.handleDisconnect(authedProfile.playerId, ws);
      }
    });
  });

  await new Promise<void>((resolve) => {
    server.listen(port, host, () => resolve());
  });

  const actualPort = (server.address() as { port?: number } | null)?.port ?? port;

  return {
    server,
    wss,
    store,
    roomManager,
    port: actualPort,
    close: async () => {
      roomManager.dispose();
      for (const client of wss.clients) {
        client.terminate();
      }
      await new Promise<void>((resolve) => wss.close(() => resolve()));
      await new Promise<void>((resolve) => server.close(() => resolve()));
    },
  };
}

const isMainEntry =
  process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);

if (isMainEntry) {
  void createLanServer().then((handle) => {
    const cfg = handle.store.getConfig();
    const lanIps = getLocalLanIpv4List();
    console.log('\n================================================');
    console.log('🀄 常熟麻将 3D · 局域网联机服务已启动');
    console.log(`本机访问:   http://localhost:${handle.port}`);
    for (const ip of lanIps) {
      console.log(`局域网访问: http://${ip}:${handle.port}`);
    }
    console.log(`当前访问码: ${cfg.accessCode}`);
    console.log(`数据目录:   ${handle.store.dataDir}`);
    console.log('提示: 同 Wi-Fi 下手机/电脑打开上方局域网地址即可联机');
    console.log('================================================\n');
  });
}
