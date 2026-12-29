import type {
  BootstrapResponse,
  ClientToServerMessage,
  LanGameSnapshot,
  LoginRequestBody,
  LoginResponseBody,
  PlayerProfile,
  RoomLobbyState,
  ServerToClientMessage,
} from '../shared/protocol.js';
import type { PlayerId } from '../core/types.js';

export async function fetchBootstrap(): Promise<BootstrapResponse> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 1600);
  try {
    const resp = await fetch('./api/bootstrap', {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const contentType = resp.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      throw new Error('Not JSON');
    }
    return (await resp.json()) as BootstrapResponse;
  } catch {
    return {
      lanServerOnline: false,
      lanAllowed: false,
      clientIp: '',
      serverUrls: [],
      accessCodeRequired: true,
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function loginWithServer(body: LoginRequestBody): Promise<LoginResponseBody> {
  const resp = await fetch('./api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return (await resp.json()) as LoginResponseBody;
}

export async function verifyServerSession(token: string): Promise<{
  ok: boolean;
  profile?: PlayerProfile;
  lanAllowed?: boolean;
  activeRoomId?: string | null;
}> {
  try {
    const resp = await fetch('./api/me', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!resp.ok) return { ok: false };
    return (await resp.json()) as {
      ok: boolean;
      profile?: PlayerProfile;
      lanAllowed?: boolean;
      activeRoomId?: string | null;
    };
  } catch {
    return { ok: false };
  }
}

export async function logoutServer(token: string): Promise<void> {
  try {
    await fetch('./api/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // ignore offline errors
  }
}

export interface LanWsCallbacks {
  onAuthOk: (profile: PlayerProfile, activeRoomId: string | null) => void;
  onRoomState: (lobby: RoomLobbyState, mySeat: PlayerId) => void;
  onGameSnapshot: (snapshot: LanGameSnapshot) => void;
  onRoomLeft: (reason?: string) => void;
  onError: (code: string, message: string) => void;
  onConnectionChange: (connected: boolean) => void;
}

export class LanWsClient {
  private readonly callbacks: LanWsCallbacks;
  private ws: WebSocket | null = null;
  private token: string | null = null;
  private shouldReconnect = false;
  private reconnectTimer: number | null = null;
  private pendingQueue: ClientToServerMessage[] = [];
  private authed = false;

  public constructor(callbacks: LanWsCallbacks) {
    this.callbacks = callbacks;
  }

  public connect(token: string): void {
    this.token = token;
    this.shouldReconnect = true;
    this.clearReconnectTimer();

    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      if (this.authed) return;
    }

    this.openSocket();
  }

  private openSocket(): void {
    if (!this.token) return;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    this.authed = false;
    const ws = new WebSocket(wsUrl);
    this.ws = ws;

    ws.addEventListener('open', () => {
      if (this.ws !== ws) return;
      this.callbacks.onConnectionChange(true);
      ws.send(JSON.stringify({ type: 'AUTH', token: this.token }));
    });

    ws.addEventListener('message', (event) => {
      if (this.ws !== ws) return;
      let msg: ServerToClientMessage;
      try {
        msg = JSON.parse(String(event.data)) as ServerToClientMessage;
      } catch {
        return;
      }

      switch (msg.type) {
        case 'AUTH_OK':
          this.authed = true;
          this.callbacks.onAuthOk(msg.profile, msg.activeRoomId);
          this.flushQueue();
          break;
        case 'ROOM_STATE':
          this.callbacks.onRoomState(msg.lobby, msg.mySeat);
          break;
        case 'GAME_SNAPSHOT':
          this.callbacks.onGameSnapshot(msg.snapshot);
          break;
        case 'ROOM_LEFT':
          this.callbacks.onRoomLeft(msg.reason);
          break;
        case 'ERROR':
          this.callbacks.onError(msg.code, msg.message);
          if (msg.code === 'LAN_ONLY' || msg.code === 'UNAUTHORIZED') {
            this.shouldReconnect = false;
          }
          break;
        case 'PONG':
          break;
      }
    });

    ws.addEventListener('close', () => {
      if (this.ws !== ws) return;
      this.ws = null;
      this.authed = false;
      this.callbacks.onConnectionChange(false);

      if (this.shouldReconnect && this.token) {
        this.clearReconnectTimer();
        this.reconnectTimer = window.setTimeout(() => {
          this.openSocket();
        }, 1500);
      }
    });
  }

  private flushQueue(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.authed) return;
    while (this.pendingQueue.length > 0) {
      const msg = this.pendingQueue.shift()!;
      this.ws.send(JSON.stringify(msg));
    }
  }

  public send(msg: ClientToServerMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.authed) {
      this.ws.send(JSON.stringify(msg));
    } else {
      this.pendingQueue.push(msg);
      if (this.token && !this.ws && this.shouldReconnect) {
        this.openSocket();
      }
    }
  }

  public disconnect(): void {
    this.shouldReconnect = false;
    this.clearReconnectTimer();
    this.pendingQueue = [];
    this.authed = false;
    if (this.ws) {
      const old = this.ws;
      this.ws = null;
      old.close();
    }
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}
