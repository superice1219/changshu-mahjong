import {
  AI_DIFFICULTY_LABELS,
  createAiAgent,
  MasterAgent,
  type AiDifficulty,
} from '../ai/difficulty.js';
import { buildVisibleCounts } from '../ai/evaluator.js';
import type { IAgent } from '../ai/agent.js';
import { OnnxAgent } from '../ai/onnx-agent.js';
import {
  countTiles,
  evaluateWinningHand,
  GameEngine,
  getWaitingTiles,
  isDragonTile,
  isSeatFlower,
  isSuitedTile,
  isWindTile,
  meetsWinThreshold,
  TILE,
  tileToString,
  type Action,
  type GameResult,
  type GameState,
  type PartialGameConfig,
  type PlayerId,
  type PlayerObservation,
  type TileKind,
} from '../core/index.js';
import {
  DEFAULT_ACCESS_CODE,
  type AuthType,
  type BootstrapResponse,
  type LanGameSnapshot,
  type LanVfxEvent,
  type RoomLobbyState,
  type RoomRules,
  type SessionInfo,
} from '../shared/protocol.js';
import { SoundManager } from './audio.js';
import {
  fetchBootstrap,
  LanWsClient,
  loginWithServer,
  logoutServer,
  verifyServerSession,
} from './lan-client.js';
import {
  MatchProgress,
  type HandRotationOutcome,
} from './match-progress.js';
import { loadBrowserOnnxSession } from './onnx-loader.js';
import {
  rotateActionToAbsolute,
  rotateActionToLocal,
  rotateGameStateForLocalSeat,
  rotateObservationForLocalSeat,
  rotateResultForLocalSeat,
  toAbsoluteSeat,
  toLocalSeat,
} from './seat-view.js';
import {
  clearLanRoomCookie,
  clearSessionCookie,
  clearSoloSnapshot,
  loadLanRoomCookie,
  loadSessionCookie,
  loadSoloSnapshot,
  localLoginOrRegister,
  saveLanRoomCookie,
  saveSessionCookie,
  saveSoloSnapshot,
} from './session-storage.js';
import { MahjongTableScene } from './table-scene.js';
import { getTileFaceDataUrl } from './tile-textures.js';

interface WaitTileInfo {
  tile: TileKind;
  remaining: number;
  flowers: number;
  statusTag: 'CAN_CHONG' | 'ZIMO_ONLY' | 'NEED_FLOWER';
}

const SEAT_NAMES = ['我 (南)', '右家 · AI', '对家 · AI', '左家 · AI'] as const;
const WIND_LABELS = ['东', '南', '西', '北'] as const;

export interface RoomSettings {
  aiDifficulty: AiDifficulty;
  totalJiangs: number;
  useOnnx: boolean;
  allowChi: boolean;
  enableSeatFlower: boolean;
  minDianPaoFlowers: number;
  maxFlowers: number;
}

export class WebGameController {
  private readonly scene: MahjongTableScene;
  private readonly sound: SoundManager;
  private aiAgents: [null, IAgent, IAgent, IAgent];

  private mode: 'solo' | 'lan' = 'solo';
  private bootstrap: BootstrapResponse = {
    lanServerOnline: false,
    lanAllowed: false,
    clientIp: '',
    serverUrls: [],
    accessCodeRequired: true,
  };
  private session: SessionInfo | null = null;
  private selectedAuthType: AuthType = 'phone';
  private lanClient: LanWsClient | null = null;
  private lanLobby: RoomLobbyState | null = null;
  private lanMySeat: PlayerId = 0;
  private lanSnapshot: LanGameSnapshot | null = null;
  private pendingRejoinRoomId: string | null = null;

  private engine: GameEngine | null = null;
  private matchProgress: MatchProgress | null = null;
  private hasStartedMatch = false;
  private settings: RoomSettings = {
    aiDifficulty: 'hard',
    totalJiangs: 1,
    useOnnx: true,
    allowChi: true,
    enableSeatFlower: false,
    minDianPaoFlowers: 3,
    maxFlowers: 30,
  };

  private sessionScores: [number, number, number, number] = [0, 0, 0, 0];
  private noWinStreaks: [number, number, number, number] = [0, 0, 0, 0];
  private aiTimerId: number | null = null;
  private runToken = 0;
  private readonly handleBeforeUnload = (e: BeforeUnloadEvent): void => {
    if (this.isMatchInProgress()) {
      e.preventDefault();
      e.returnValue = '当前麻将对局正在进行中，确定要刷新或离开吗？';
    }
  };

  // DOM elements
  private readonly matchProgressEl = document.getElementById('match-progress-pill')!;
  private readonly wallCountEl = document.getElementById('wall-count-pill')!;
  private readonly ruleSummaryEl = document.getElementById('rule-summary-pill')!;
  private readonly chengBaoHudEl = document.getElementById('chengbao-hud')!;
  private readonly actionBarEl = document.getElementById('action-bar')!;
  private readonly tenpaiPanelEl = document.getElementById('tenpai-panel')!;
  private readonly turnHintEl = document.getElementById('turn-hint')!;

  private tenpaiDiscardMap = new Map<TileKind, WaitTileInfo[]>();
  private currentWaits: WaitTileInfo[] = [];
  private hasSpecialActionBar = false;
  private readonly vfxLayerEl = document.getElementById('vfx-layer')!;
  private readonly soundBtn = document.getElementById('btn-sound')!;
  private readonly configModal = document.getElementById('config-modal')!;
  private readonly resultModal = document.getElementById('result-modal')!;
  private readonly resultTitleEl = document.getElementById('result-title')!;
  private readonly resultSubtitleEl = document.getElementById('result-subtitle')!;
  private readonly resultBodyEl = document.getElementById('result-body')!;

  private readonly brandAiStatusEl = document.getElementById('brand-ai-status')!;
  private readonly cfgAiDifficulty = document.getElementById('cfg-ai-difficulty') as HTMLSelectElement;
  private readonly cfgTotalJiangs = document.getElementById('cfg-total-jiangs') as HTMLSelectElement;
  private readonly cfgUseOnnx = document.getElementById('cfg-use-onnx') as HTMLInputElement;
  private readonly cfgAllowChi = document.getElementById('cfg-allow-chi') as HTMLInputElement;
  private readonly cfgSeatFlower = document.getElementById('cfg-seat-flower') as HTMLInputElement;
  private readonly cfgMinFlowers = document.getElementById('cfg-min-flowers') as HTMLSelectElement;
  private readonly cfgMaxFlowers = document.getElementById('cfg-max-flowers') as HTMLSelectElement;
  private readonly cancelConfigBtn = document.getElementById('btn-cancel-config') as HTMLButtonElement;
  private readonly nextRoundBtn = document.getElementById('btn-next-round') as HTMLButtonElement;

  // Login & LAN Lobby DOM elements
  private readonly playerProfilePill = document.getElementById('player-profile-pill')!;
  private readonly playerProfileNameEl = document.getElementById('player-profile-name')!;
  private readonly switchAccountBtn = document.getElementById('btn-switch-account') as HTMLButtonElement;
  private readonly openLanBtn = document.getElementById('btn-open-lan') as HTMLButtonElement;

  private readonly loginModal = document.getElementById('login-modal')!;
  private readonly loginEnvHintEl = document.getElementById('login-env-hint')!;
  private readonly tabAuthPhone = document.getElementById('tab-auth-phone') as HTMLButtonElement;
  private readonly tabAuthWechat = document.getElementById('tab-auth-wechat') as HTMLButtonElement;
  private readonly loginAccessCodeInput = document.getElementById('login-access-code') as HTMLInputElement;
  private readonly loginIdentifierLabel = document.getElementById('login-identifier-label')!;
  private readonly loginIdentifierInput = document.getElementById('login-identifier') as HTMLInputElement;
  private readonly loginNicknameInput = document.getElementById('login-nickname') as HTMLInputElement;
  private readonly loginPasswordInput = document.getElementById('login-password') as HTMLInputElement;
  private readonly loginErrorEl = document.getElementById('login-error')!;
  private readonly loginSubmitBtn = document.getElementById('btn-login-submit') as HTMLButtonElement;

  private readonly lanModal = document.getElementById('lan-modal')!;
  private readonly lanStatusSubtitleEl = document.getElementById('lan-status-subtitle')!;
  private readonly lanEntryView = document.getElementById('lan-entry-view')!;
  private readonly lanEnvNoticeEl = document.getElementById('lan-env-notice')!;
  private readonly lanCreateBtn = document.getElementById('btn-lan-create') as HTMLButtonElement;
  private readonly lanJoinCodeInput = document.getElementById('lan-join-code') as HTMLInputElement;
  private readonly lanJoinBtn = document.getElementById('btn-lan-join') as HTMLButtonElement;
  private readonly lanErrorEl = document.getElementById('lan-error')!;
  private readonly lanRoomView = document.getElementById('lan-room-view')!;
  private readonly lanRoomCodeEl = document.getElementById('lan-room-code')!;
  private readonly lanRoomPhaseEl = document.getElementById('lan-room-phase')!;
  private readonly lanSeatsGridEl = document.getElementById('lan-seats-grid')!;
  private readonly lanRoomHintEl = document.getElementById('lan-room-hint')!;
  private readonly lanCloseBtn = document.getElementById('btn-lan-close') as HTMLButtonElement;
  private readonly lanLeaveBtn = document.getElementById('btn-lan-leave') as HTMLButtonElement;
  private readonly lanStartBtn = document.getElementById('btn-lan-start') as HTMLButtonElement;

  public constructor(canvasContainer: HTMLElement) {
    this.sound = new SoundManager();
    this.aiAgents = this.createAiAgents(this.settings.aiDifficulty, this.settings.useOnnx);

    this.scene = new MahjongTableScene(canvasContainer, {
      onTileDiscard: (tile) => this.handleHumanDiscard(tile),
      onTileSelect: () => this.sound.playSelect(),
      onTilePreview: (tile) => this.handleHumanTilePreview(tile),
    });

    window.addEventListener('beforeunload', this.handleBeforeUnload);
    this.bindUiEvents();
    this.updateRuleSummary();
    void this.bootstrapAndRestore();
  }

  private openConfigModal(initialSetup: boolean): void {
    this.cfgAiDifficulty.value = this.settings.aiDifficulty;
    this.cfgTotalJiangs.value = String(this.settings.totalJiangs);
    this.cfgUseOnnx.checked = this.settings.useOnnx;
    this.cfgAllowChi.checked = this.settings.allowChi;
    this.cfgSeatFlower.checked = this.settings.enableSeatFlower;
    this.cfgMinFlowers.value = String(this.settings.minDianPaoFlowers);
    this.cfgMaxFlowers.value = String(this.settings.maxFlowers);
    this.cancelConfigBtn.classList.toggle('hidden', initialSetup && !this.hasStartedMatch);
    this.configModal.classList.remove('hidden');
  }

  private createAiAgents(
    difficulty: AiDifficulty,
    useOnnx: boolean,
  ): [null, IAgent, IAgent, IAgent] {
    const handCount = this.matchProgress?.getSnapshot().handNumber ?? 0;
    const baseSeed = (Date.now() ^ ((handCount + 1) * 9973)) >>> 0;
    const label = AI_DIFFICULTY_LABELS[difficulty];
    const agents: [null, IAgent, IAgent, IAgent] = [
      null,
      createAiAgent(difficulty, {
        name: `${label}-AI-1`,
        seed: baseSeed + 1,
        useOnnx,
        loadSession: () => loadBrowserOnnxSession(),
      }),
      createAiAgent(difficulty, {
        name: `${label}-AI-2`,
        seed: baseSeed + 2,
        useOnnx,
        loadSession: () => loadBrowserOnnxSession(),
      }),
      createAiAgent(difficulty, {
        name: `${label}-AI-3`,
        seed: baseSeed + 3,
        useOnnx,
        loadSession: () => loadBrowserOnnxSession(),
      }),
    ];

    const firstAgent = agents[1];
    if (useOnnx && (firstAgent instanceof OnnxAgent || firstAgent instanceof MasterAgent)) {
      this.brandAiStatusEl.textContent = `${label} AI · ONNX 加载中…`;
      void firstAgent.warmup().then((ready) => {
        if (this.settings.aiDifficulty === difficulty && this.settings.useOnnx === useOnnx) {
          this.brandAiStatusEl.textContent = ready
            ? difficulty === 'master'
              ? `${label} AI · EV 搜算 + ONNX 融合`
              : `${label} AI · ONNX 神经网络推理`
            : `${label} AI · 本地规则引擎`;
        }
      });
    } else {
      this.brandAiStatusEl.textContent =
        difficulty === 'master'
          ? `${label} AI · 精确算花 EV + 读牌防炮`
          : `${label} AI · 3D 牌桌`;
    }

    return agents;
  }

  private bindUiEvents(): void {
    this.soundBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.soundBtn.textContent = muted ? '🔇' : '🔊';
    });

    document.getElementById('btn-open-config')!.addEventListener('click', () => {
      if (this.mode === 'lan' && this.lanLobby) {
        this.openLanModal();
        return;
      }
      this.openConfigModal(false);
    });

    this.openLanBtn.addEventListener('click', () => {
      if (!this.session) {
        this.openLoginModal();
        return;
      }
      this.openLanModal();
    });

    this.switchAccountBtn.addEventListener('click', () => {
      void this.handleSwitchAccount();
    });

    this.tabAuthPhone.addEventListener('click', () => this.setAuthTab('phone'));
    this.tabAuthWechat.addEventListener('click', () => this.setAuthTab('wechat'));
    this.loginSubmitBtn.addEventListener('click', () => {
      void this.handleLoginSubmit();
    });
    this.loginPasswordInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        void this.handleLoginSubmit();
      }
    });

    this.lanCreateBtn.addEventListener('click', () => {
      if (!this.bootstrap.lanAllowed || !this.session) return;
      this.hideLanError();
      this.ensureLanClient();
      const rules: RoomRules = {
        aiDifficulty: this.settings.aiDifficulty,
        totalJiangs: this.settings.totalJiangs,
        allowChi: this.settings.allowChi,
        enableSeatFlower: this.settings.enableSeatFlower,
        minDianPaoFlowers: this.settings.minDianPaoFlowers,
        maxFlowers: this.settings.maxFlowers,
      };
      this.lanClient?.send({ type: 'CREATE_ROOM', rules });
    });

    this.lanJoinBtn.addEventListener('click', () => {
      if (!this.bootstrap.lanAllowed || !this.session) return;
      const roomId = this.lanJoinCodeInput.value.trim();
      if (!/^\d{4}$/.test(roomId)) {
        this.showLanError('请输入 4 位数字房间号');
        return;
      }
      this.hideLanError();
      this.ensureLanClient();
      this.lanClient?.send({ type: 'JOIN_ROOM', roomId });
    });

    this.lanStartBtn.addEventListener('click', () => {
      this.lanClient?.send({ type: 'START_MATCH' });
    });

    this.lanLeaveBtn.addEventListener('click', () => {
      this.lanClient?.send({ type: 'LEAVE_ROOM' });
    });

    this.lanCloseBtn.addEventListener('click', () => {
      this.lanModal.classList.add('hidden');
      if (this.mode === 'solo' && !this.hasStartedMatch) {
        this.openConfigModal(true);
      }
    });

    this.cancelConfigBtn.addEventListener('click', () => {
      if (this.hasStartedMatch) {
        this.configModal.classList.add('hidden');
      }
    });

    document.getElementById('btn-start-game')!.addEventListener('click', () => {
      const rawDiff = this.cfgAiDifficulty.value;
      const nextDifficulty: AiDifficulty =
        rawDiff === 'casual' || rawDiff === 'normal' || rawDiff === 'hard' || rawDiff === 'master'
          ? rawDiff
          : 'hard';
      const nextUseOnnx = this.cfgUseOnnx.checked;
      const nextTotalJiangs = Math.max(0, Number(this.cfgTotalJiangs.value) || 0);
      this.settings = {
        aiDifficulty: nextDifficulty,
        totalJiangs: nextTotalJiangs,
        useOnnx: nextUseOnnx,
        allowChi: this.cfgAllowChi.checked,
        enableSeatFlower: this.cfgSeatFlower.checked,
        minDianPaoFlowers: Number(this.cfgMinFlowers.value),
        maxFlowers: Number(this.cfgMaxFlowers.value),
      };
      this.aiAgents = this.createAiAgents(nextDifficulty, nextUseOnnx);
      this.configModal.classList.add('hidden');
      this.resultModal.classList.add('hidden');
      this.mode = 'solo';
      this.startNewMatch();
    });

    document.getElementById('btn-result-config')!.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      if (this.mode === 'lan') {
        this.openLanModal();
      } else {
        this.openConfigModal(false);
      }
    });

    this.nextRoundBtn.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      if (this.mode === 'lan') {
        this.lanClient?.send({ type: 'NEXT_ROUND' });
        return;
      }
      if (this.matchProgress?.isMatchFinished()) {
        clearSoloSnapshot();
        this.openConfigModal(false);
      } else {
        this.startNewRound();
      }
    });
  }

  private isMatchInProgress(): boolean {
    if (this.mode === 'lan') {
      return this.lanLobby !== null && this.lanLobby.phase === 'PLAYING';
    }
    return this.engine !== null && !this.engine.isFinished();
  }

  private async bootstrapAndRestore(): Promise<void> {
    this.bootstrap = await fetchBootstrap();
    this.updateLanEnvironmentUi();

    const saved = loadSessionCookie();
    if (saved) {
      if (this.bootstrap.lanServerOnline && saved.isServerBacked) {
        const verified = await verifyServerSession(saved.token);
        if (verified.ok && verified.profile) {
          const refreshed: SessionInfo = {
            ...saved,
            profile: verified.profile,
          };
          saveSessionCookie(refreshed);
          this.onAuthenticated(refreshed, verified.activeRoomId ?? null);
          return;
        }
        // Server token expired (e.g. server data cleared) -> prefill login modal
        this.prefillLoginFromSession(saved);
        this.openLoginModal('登录凭证已过期，请重新输入密码验证身份');
        return;
      }

      if (!this.bootstrap.lanServerOnline && !saved.isServerBacked) {
        this.onAuthenticated(saved, null);
        return;
      }

      // Switched between static web and LAN server -> prefill login form
      this.prefillLoginFromSession(saved);
      this.openLoginModal(
        this.bootstrap.lanServerOnline
          ? '已连接到局域网联机服务，请验证身份以启用局域网联机与本地战绩存储'
          : undefined,
      );
      return;
    }

    this.openLoginModal();
  }

  private prefillLoginFromSession(saved: SessionInfo): void {
    this.setAuthTab(saved.profile.authType);
    this.loginAccessCodeInput.value = saved.accessCode || DEFAULT_ACCESS_CODE;
    this.loginIdentifierInput.value = saved.profile.identifier;
    this.loginNicknameInput.value = saved.profile.nickname;
  }

  private setAuthTab(authType: AuthType): void {
    this.selectedAuthType = authType;
    this.tabAuthPhone.classList.toggle('active', authType === 'phone');
    this.tabAuthWechat.classList.toggle('active', authType === 'wechat');
    if (authType === 'phone') {
      this.loginIdentifierLabel.textContent = '手机号';
      this.loginIdentifierInput.placeholder = '请输入 11 位手机号';
    } else {
      this.loginIdentifierLabel.textContent = '微信号';
      this.loginIdentifierInput.placeholder = '请输入微信号或微信名';
    }
  }

  private openLoginModal(notice?: string): void {
    this.loginEnvHintEl.textContent = this.bootstrap.lanAllowed
      ? '🟢 已连接局域网联机服务 · 凭访问码登录可单机或局域网联机'
      : this.bootstrap.lanServerOnline
        ? '🌐 当前为公网访问 · 凭访问码登录仅支持单机 AI 对战'
        : '🌐 静态网页模式 · 凭访问码登录支持单机 AI 对战（联机需连接局域网服务）';
    if (!this.loginAccessCodeInput.value) {
      this.loginAccessCodeInput.value = DEFAULT_ACCESS_CODE;
    }
    if (notice) {
      this.loginErrorEl.textContent = notice;
      this.loginErrorEl.classList.remove('hidden');
    } else {
      this.loginErrorEl.classList.add('hidden');
    }
    this.configModal.classList.add('hidden');
    this.lanModal.classList.add('hidden');
    this.loginModal.classList.remove('hidden');
  }

  private async handleLoginSubmit(): Promise<void> {
    const accessCode = this.loginAccessCodeInput.value.trim();
    const identifier = this.loginIdentifierInput.value.trim();
    const nickname = this.loginNicknameInput.value.trim();
    const password = this.loginPasswordInput.value.trim();

    this.loginErrorEl.classList.add('hidden');
    this.loginSubmitBtn.disabled = true;

    try {
      const payload = {
        accessCode,
        authType: this.selectedAuthType,
        identifier,
        nickname,
        password,
      };
      const resp = this.bootstrap.lanServerOnline
        ? await loginWithServer(payload)
        : localLoginOrRegister(payload);

      if (!resp.ok || !resp.token || !resp.profile) {
        this.loginErrorEl.textContent = resp.error ?? '登录失败，请检查输入';
        this.loginErrorEl.classList.remove('hidden');
        return;
      }

      if (typeof resp.lanAllowed === 'boolean') {
        this.bootstrap.lanAllowed = resp.lanAllowed;
      }

      const session: SessionInfo = {
        token: resp.token,
        accessCode,
        profile: resp.profile,
        isServerBacked: this.bootstrap.lanServerOnline,
      };
      saveSessionCookie(session);
      this.loginPasswordInput.value = '';
      this.loginModal.classList.add('hidden');
      this.onAuthenticated(session, null);
    } catch {
      this.loginErrorEl.textContent = '连接登录服务失败，请稍后重试';
      this.loginErrorEl.classList.remove('hidden');
    } finally {
      this.loginSubmitBtn.disabled = false;
    }
  }

  private onAuthenticated(session: SessionInfo, serverActiveRoomId: string | null): void {
    this.session = session;
    const authIcon = session.profile.authType === 'wechat' ? '💬' : '📱';
    this.playerProfileNameEl.textContent = `${authIcon} ${session.profile.nickname}`;
    this.playerProfilePill.classList.remove('hidden');
    this.updateLanEnvironmentUi();

    // 1. Auto-rejoin LAN room after accidental refresh
    if (this.bootstrap.lanAllowed && session.isServerBacked) {
      const rejoinRoomId = serverActiveRoomId || loadLanRoomCookie(session.profile.playerId);
      if (rejoinRoomId) {
        this.pendingRejoinRoomId = rejoinRoomId;
        this.ensureLanClient();
        return;
      }
    }

    // 2. Auto-restore single-player match snapshot after accidental refresh
    const soloSnap = loadSoloSnapshot(session.profile.playerId);
    if (soloSnap) {
      this.restoreSoloFromSnapshot(soloSnap);
      return;
    }

    // 3. Fresh entry -> open solo setup modal
    this.openConfigModal(true);
  }

  private async handleSwitchAccount(): Promise<void> {
    if (this.isMatchInProgress()) {
      const ok = window.confirm('当前对局正在进行中，确定要切换账号吗？');
      if (!ok) return;
    }
    if (this.session?.isServerBacked) {
      await logoutServer(this.session.token);
    }
    this.lanClient?.disconnect();
    this.lanClient = null;
    this.lanLobby = null;
    this.lanSnapshot = null;
    this.mode = 'solo';
    clearLanRoomCookie();
    clearSessionCookie();
    this.session = null;
    this.playerProfilePill.classList.add('hidden');
    this.openLoginModal();
  }

  private updateLanEnvironmentUi(): void {
    const canLan = this.bootstrap.lanServerOnline && this.bootstrap.lanAllowed;
    this.openLanBtn.textContent = canLan ? '局域网联机' : '局域网联机（仅局域网）';
    this.lanCreateBtn.disabled = !canLan;
    this.lanJoinBtn.disabled = !canLan;
    this.lanJoinCodeInput.disabled = !canLan;

    if (canLan) {
      const urls =
        this.bootstrap.serverUrls.length > 0
          ? `<br/>同 Wi-Fi 牌友可访问：<strong>${this.bootstrap.serverUrls.join(' / ')}</strong>`
          : '';
      this.lanEnvNoticeEl.className = 'lan-notice';
      this.lanEnvNoticeEl.innerHTML = `🟢 已接入本地局域网联机服务（本机 IP：${this.bootstrap.clientIp || 'LAN'}）。${urls}`;
      this.lanStatusSubtitleEl.textContent = '同一 Wi-Fi / 局域网内可建房联机，空位自动补 AI';
    } else {
      this.lanEnvNoticeEl.className = 'lan-notice warn';
      this.lanEnvNoticeEl.innerHTML =
        '⚠ 当前为公网或静态网页环境。<strong>局域网联机仅限同一局域网内连接</strong>；你现在可以继续使用单机 AI 模式，或在同一 Wi-Fi 下运行 <code>npm run lan</code> 后访问局域网地址联机。';
      this.lanStatusSubtitleEl.textContent = '当前环境仅开放单机 AI 对战';
    }
  }

  private openLanModal(): void {
    this.updateLanEnvironmentUi();
    this.hideLanError();
    if (this.lanLobby) {
      this.renderLanRoomView();
    } else {
      this.lanEntryView.classList.remove('hidden');
      this.lanRoomView.classList.add('hidden');
      this.lanLeaveBtn.classList.add('hidden');
      this.lanStartBtn.classList.add('hidden');
      this.lanCloseBtn.classList.remove('hidden');
    }
    this.configModal.classList.add('hidden');
    this.lanModal.classList.remove('hidden');
  }

  private showLanError(message: string): void {
    this.lanErrorEl.textContent = message;
    this.lanErrorEl.classList.remove('hidden');
  }

  private hideLanError(): void {
    this.lanErrorEl.classList.add('hidden');
  }

  private ensureLanClient(): void {
    if (!this.session) return;
    if (!this.lanClient) {
      this.lanClient = new LanWsClient({
        onAuthOk: (_profile, activeRoomId) => {
          const roomToRejoin = this.pendingRejoinRoomId || activeRoomId;
          this.pendingRejoinRoomId = null;
          if (roomToRejoin) {
            this.lanClient?.send({ type: 'REJOIN_ROOM', roomId: roomToRejoin });
          }
        },
        onRoomState: (lobby, mySeat) => {
          this.mode = 'lan';
          this.lanLobby = lobby;
          this.lanMySeat = mySeat;
          if (this.session) {
            saveLanRoomCookie(lobby.roomId, this.session.profile.playerId);
          }
          if (lobby.phase === 'LOBBY') {
            this.renderLanRoomView();
            this.lanModal.classList.remove('hidden');
            this.configModal.classList.add('hidden');
          } else if (this.lanSnapshot) {
            // Update seat online/offline tags live during gameplay
            this.lanSnapshot = { ...this.lanSnapshot, lobby };
            this.syncLanView(this.lanSnapshot);
          }
        },
        onGameSnapshot: (snapshot) => {
          this.handleLanGameSnapshot(snapshot);
        },
        onRoomLeft: (reason) => {
          this.mode = 'solo';
          this.lanLobby = null;
          this.lanSnapshot = null;
          clearLanRoomCookie();
          this.lanEntryView.classList.remove('hidden');
          this.lanRoomView.classList.add('hidden');
          this.lanLeaveBtn.classList.add('hidden');
          this.lanStartBtn.classList.add('hidden');
          this.lanCloseBtn.classList.remove('hidden');
          if (reason) {
            this.showLanError(reason);
          }
          if (!this.hasStartedMatch) {
            this.lanModal.classList.add('hidden');
            this.openConfigModal(true);
          }
        },
        onError: (_code, message) => {
          this.showLanError(message);
        },
        onConnectionChange: (connected) => {
          if (this.mode === 'lan') {
            this.brandAiStatusEl.textContent = connected
              ? `局域网联机 · 房间 ${this.lanLobby?.roomId ?? '--'}`
              : '局域网连接断开 · 正在自动重连…';
          }
        },
      });
    }
    this.lanClient.connect(this.session.token);
  }

  private renderLanRoomView(): void {
    if (!this.lanLobby || !this.session) return;
    const isHost = this.lanLobby.hostPlayerId === this.session.profile.playerId;

    this.lanEntryView.classList.add('hidden');
    this.lanRoomView.classList.remove('hidden');
    this.lanRoomCodeEl.textContent = this.lanLobby.roomId;
    this.lanRoomPhaseEl.textContent =
      this.lanLobby.phase === 'LOBBY' ? '等待开局' : '对局进行中';

    const seatLabels = ['座位 1（东）', '座位 2（南）', '座位 3（西）', '座位 4（北）'];
    this.lanSeatsGridEl.innerHTML = this.lanLobby.seats
      .map((s) => {
        const cardCls = s.isAi ? 'lan-seat-card' : 'lan-seat-card human';
        const roleTag = s.isHost ? '👑 房主' : s.isAi ? '🤖 AI 补位' : '真人';
        const statusHtml = s.isAi
          ? '<span class="lan-status-dot">随时补位</span>'
          : s.connected
            ? '<span class="lan-status-dot">● 在线</span>'
            : '<span class="lan-status-dot offline">● 重连中</span>';
        return `
          <div class="${cardCls}">
            <div class="lan-seat-top">
              <span>${seatLabels[s.seatId]}</span>
              <span>${roleTag}</span>
            </div>
            <div class="lan-seat-name">${s.nickname}</div>
            ${statusHtml}
          </div>
        `;
      })
      .join('');

    this.lanLeaveBtn.classList.remove('hidden');
    this.lanCloseBtn.classList.toggle('hidden', this.lanLobby.phase === 'LOBBY');
    this.lanStartBtn.classList.toggle('hidden', !isHost || this.lanLobby.phase !== 'LOBBY');
    this.lanRoomHintEl.textContent = isHost
      ? '你是房主：告知同 Wi-Fi 牌友上方 4 位房间号，人齐后点「开始联机对局」（未满空位自动补 AI）。'
      : '已入座！等待房主点击「开始联机对局」…';
  }

  private handleLanGameSnapshot(snapshot: LanGameSnapshot): void {
    this.mode = 'lan';
    this.clearAiTimer();
    this.lanLobby = snapshot.lobby;
    this.lanMySeat = snapshot.mySeat;
    this.lanSnapshot = snapshot;
    this.hasStartedMatch = true;
    this.lanModal.classList.add('hidden');
    this.configModal.classList.add('hidden');

    if (this.session) {
      saveLanRoomCookie(snapshot.roomId, this.session.profile.playerId);
    }

    this.brandAiStatusEl.textContent = `局域网联机 · 房间 ${snapshot.roomId}`;
    this.playLanVfxEvents(snapshot.vfxEvents, snapshot.mySeat);
    this.syncLanView(snapshot);

    if (snapshot.result && snapshot.rotation) {
      const localResult = rotateResultForLocalSeat(snapshot.result, snapshot.mySeat);
      const localRotation: HandRotationOutcome = {
        ...snapshot.rotation,
        previousDealerId: toLocalSeat(snapshot.rotation.previousDealerId, snapshot.mySeat),
        nextDealerId: toLocalSeat(snapshot.rotation.nextDealerId, snapshot.mySeat),
      };
      this.showResultModal(localResult, localRotation);
    } else {
      this.resultModal.classList.add('hidden');
    }
  }

  private playLanVfxEvents(events: readonly LanVfxEvent[], mySeat: PlayerId): void {
    for (const ev of events) {
      const localSeat: PlayerId | 'center' =
        ev.seatId === 'center' ? 'center' : toLocalSeat(ev.seatId, mySeat);

      if (ev.kind === 'ACTION') {
        if (ev.actionType === 'DISCARD') this.sound.playDiscard();
        else if (ev.actionType === 'CHI') this.sound.playChi();
        else if (ev.actionType === 'PENG') this.sound.playPeng();
        else if (
          ev.actionType === 'MING_GANG' ||
          ev.actionType === 'AN_GANG' ||
          ev.actionType === 'BU_GANG'
        ) {
          this.sound.playGang();
        } else if (ev.actionType === 'HU') {
          this.sound.playHu();
        }
        if (ev.label) {
          this.spawnCallout(ev.label, localSeat, ev.variant);
        }
      } else if (ev.kind === 'FLOWER') {
        if (localSeat !== 'center' && ev.flowerTiles) {
          ev.flowerTiles.forEach((f, idx) => {
            this.scene.triggerFlowerEffect(localSeat, f, idx);
          });
        }
        this.sound.playFlower();
        this.spawnCallout(ev.label, localSeat, 'flower');
      } else if (ev.kind === 'CHENGBAO') {
        this.sound.playChengBaoWarning();
        this.spawnCallout(ev.label, 'center', 'chengbao');
      } else if (ev.kind === 'DEALER_SET') {
        this.spawnCallout(ev.label, 'center', 'flower');
      }
    }
  }

  private syncLanView(snapshot: LanGameSnapshot): void {
    const localObs = rotateObservationForLocalSeat(snapshot.observation, snapshot.mySeat);
    const localFullState = snapshot.fullState
      ? rotateGameStateForLocalSeat(snapshot.fullState, snapshot.mySeat)
      : null;
    const localLegal = snapshot.legalActions.map((a) => rotateActionToLocal(a, snapshot.mySeat));
    const canHumanDiscard =
      localObs.phase === 'PLAYING' &&
      localObs.currentPlayer === 0 &&
      localLegal.some((a) => a.type === 'DISCARD');

    this.updateTenpaiAnalysis(localObs, canHumanDiscard);
    this.scene.syncState(
      localObs,
      localFullState,
      canHumanDiscard,
      new Set(this.tenpaiDiscardMap.keys()),
    );

    const progress = MatchProgress.fromSnapshot(snapshot.matchProgress);
    this.matchProgressEl.textContent = progress.formatHudText();
    this.wallCountEl.innerHTML = `余牌 <strong>${localObs.remainingWallCount}</strong>`;

    const rules = snapshot.lobby.rules;
    const chiStr = rules.allowChi ? '允许吃' : '禁吃';
    const seatFlowerStr = rules.enableSeatFlower ? '正花2花' : '平花1花';
    const capStr = rules.maxFlowers > 0 ? `${rules.maxFlowers}花封顶` : '不封顶';
    this.ruleSummaryEl.textContent = `房间 ${snapshot.roomId} · ${chiStr} · ${seatFlowerStr} · ${rules.minDianPaoFlowers}花起胡 · ${capStr}`;

    for (let i = 0; i < 4; i++) {
      const localPid = i as PlayerId;
      const absPid = toAbsoluteSeat(localPid, snapshot.mySeat);
      const seatInfo = snapshot.lobby.seats[absPid]!;
      const pView = localObs.players[localPid];
      const badge = document.getElementById(`seat-badge-${localPid}`)!;
      const isActive = localObs.phase !== 'FINISHED' && localObs.currentPlayer === localPid;
      badge.classList.toggle('active', isActive);

      const score = snapshot.lobby.sessionScores[absPid];
      const scoreClass = score > 0 ? 'score-pos' : score < 0 ? 'score-neg' : '';
      const scoreText = score > 0 ? `+${score}` : `${score}`;
      const windChar = WIND_LABELS[pView.seatWind]!;
      const dealerLabel =
        snapshot.matchProgress.lianZhuangCount > 0
          ? `连${snapshot.matchProgress.lianZhuangCount}庄`
          : '庄';
      const dealerHtml =
        localPid === localObs.dealerId ? `<span class="dealer-tag">${dealerLabel}</span>` : '';
      const offlineTag =
        !seatInfo.isAi && !seatInfo.connected ? ' <span style="color:#ffb870">(重连中)</span>' : '';
      const displayName =
        localPid === 0 ? `${seatInfo.nickname} (我)` : seatInfo.nickname;
      const displayFlowers = this.calculateDisplayFlowers(localObs, localPid);

      badge.innerHTML = `
        <div class="seat-row">
          <span class="seat-name">${displayName} · ${windChar}${offlineTag}</span>
          ${dealerHtml}
        </div>
        <div class="seat-meta">
          <span>🌸 ${displayFlowers}花</span>
          <span>副露 ${pView.melds.length}</span>
          <span class="${scoreClass}">${scoreText}</span>
        </div>
      `;
    }

    this.renderChengBaoHud(localObs.feedMatrix, localObs.config.chengBaoThreshold);
    this.renderHumanActionBar(localLegal);
    this.renderTenpaiPanel(null);
    this.turnHintEl.classList.toggle('hidden', !canHumanDiscard);
  }

  private getLocalSeatDisplayName(localPid: PlayerId): string {
    if (this.mode === 'lan' && this.lanLobby) {
      const absPid = toAbsoluteSeat(localPid, this.lanMySeat);
      const seat = this.lanLobby.seats[absPid];
      if (seat) {
        return localPid === 0 ? `${seat.nickname} (我)` : seat.nickname;
      }
    }
    if (localPid === 0 && this.session) {
      return `${this.session.profile.nickname} (我)`;
    }
    return SEAT_NAMES[localPid];
  }

  private getLocalSessionScore(localPid: PlayerId): number {
    if (this.mode === 'lan' && this.lanLobby) {
      return this.lanLobby.sessionScores[toAbsoluteSeat(localPid, this.lanMySeat)];
    }
    return this.sessionScores[localPid];
  }

  private persistSoloSnapshot(): void {
    if (this.mode !== 'solo' || !this.session || !this.engine || !this.matchProgress) return;
    if (this.engine.isFinished() && this.matchProgress.isMatchFinished()) {
      clearSoloSnapshot();
      return;
    }
    saveSoloSnapshot({
      version: 1,
      playerId: this.session.profile.playerId,
      settings: { ...this.settings },
      engineState: this.engine.getState(),
      matchProgress: this.matchProgress.getSnapshot(),
      sessionScores: [...this.sessionScores] as [number, number, number, number],
      noWinStreaks: [...this.noWinStreaks] as [number, number, number, number],
      savedAt: Date.now(),
    });
  }

  private restoreSoloFromSnapshot(snap: import('./session-storage.js').SoloMatchSnapshot): void {
    this.mode = 'solo';
    this.settings = { ...snap.settings };
    this.matchProgress = MatchProgress.fromSnapshot(snap.matchProgress);
    this.sessionScores = [...snap.sessionScores] as [number, number, number, number];
    this.noWinStreaks = [...snap.noWinStreaks] as [number, number, number, number];
    this.aiAgents = this.createAiAgents(this.settings.aiDifficulty, this.settings.useOnnx);
    this.engine = GameEngine.fromState(snap.engineState);
    this.hasStartedMatch = true;
    this.configModal.classList.add('hidden');
    this.resultModal.classList.add('hidden');
    this.updateRuleSummary();
    this.syncView();
    this.spawnCallout('已恢复上次牌局', 'center', 'flower');

    if (this.engine.isFinished()) {
      const result = this.engine.getResult();
      if (result) {
        const rotation: HandRotationOutcome = {
          dealerStayed: this.matchProgress.getSnapshot().lianZhuangCount > 0,
          previousDealerId: this.matchProgress.getSnapshot().currentDealerId,
          nextDealerId: this.matchProgress.getSnapshot().currentDealerId,
          matchFinished: this.matchProgress.isMatchFinished(),
        };
        this.showResultModal(result, rotation);
      }
    } else {
      this.driveLoop();
    }
  }

  private clearAiTimer(): void {
    if (this.aiTimerId !== null) {
      window.clearTimeout(this.aiTimerId);
      this.aiTimerId = null;
    }
  }

  /**
   * Starts a brand-new match with fresh scores, configured 将数, and a randomly chosen initial dealer.
   */
  public startNewMatch(): void {
    const initialDealerId = MatchProgress.pickRandomDealer();
    this.matchProgress = new MatchProgress(this.settings.totalJiangs, initialDealerId);
    this.sessionScores = [0, 0, 0, 0];
    this.noWinStreaks = [0, 0, 0, 0];
    this.hasStartedMatch = true;
    this.startNewRound(true);
  }

  public startNewRound(isFirstHandOfMatch = false): void {
    if (!this.matchProgress) {
      this.startNewMatch();
      return;
    }

    this.clearAiTimer();
    this.runToken += 1;
    const snap = this.matchProgress.startNextHand();

    const config: PartialGameConfig = {
      seed: (Date.now() ^ (snap.handNumber * 2654435761)) >>> 0,
      dealerId: snap.currentDealerId,
      roundWind: snap.roundWind,
      allowChi: this.settings.allowChi,
      allowMultiHu: true,
      scoring: {
        enableSeatFlower: this.settings.enableSeatFlower,
        minDianPaoFlowers: this.settings.minDianPaoFlowers,
        maxFlowers: this.settings.maxFlowers,
      },
      eloAssist: {
        playerScores: [...this.sessionScores] as [number, number, number, number],
        noWinStreaks: [...this.noWinStreaks] as [number, number, number, number],
      },
    };

    this.engine = GameEngine.createGame(config);
    this.updateRuleSummary();
    this.syncView();
    this.persistSoloSnapshot();

    if (isFirstHandOfMatch) {
      this.spawnCallout(`定庄：${this.getLocalSeatDisplayName(snap.currentDealerId)}`, 'center', 'flower');
    }

    // Animate initial dealt flowers gently
    const initState = this.engine.getState();
    for (let pid = 0; pid < 4; pid++) {
      const flowers = initState.players[pid]!.flowers;
      if (flowers.length > 0) {
        flowers.forEach((f, idx) => {
          this.scene.triggerFlowerEffect(pid as PlayerId, f, idx);
        });
        this.spawnCallout(`补花 +${flowers.length}`, pid as PlayerId, 'flower');
      }
    }
    if (initState.players.some((p) => p.flowers.length > 0)) {
      this.sound.playFlower();
    }

    this.driveLoop();
  }

  private updateRuleSummary(): void {
    const chiStr = this.settings.allowChi ? '允许吃' : '禁吃';
    const seatFlowerStr = this.settings.enableSeatFlower ? '正花2花' : '平花1花';
    const capStr = this.settings.maxFlowers > 0 ? `${this.settings.maxFlowers}花封顶` : '不封顶';
    this.ruleSummaryEl.textContent = `${chiStr} · ${seatFlowerStr} · ${this.settings.minDianPaoFlowers}花起胡 · ${capStr}`;
  }

  private syncView(): void {
    if (!this.engine || !this.matchProgress) return;
    const obs = this.engine.getObservation(0);
    const fullState = this.engine.isFinished() ? this.engine.getState() : null;
    const humanLegal = this.engine.getLegalActions(0);
    const canHumanDiscard =
      obs.phase === 'PLAYING' &&
      obs.currentPlayer === 0 &&
      humanLegal.some((a) => a.type === 'DISCARD');

    // Compute tenpai hints (both discard-to-tenpai and active tenpai waits)
    this.updateTenpaiAnalysis(obs, canHumanDiscard);

    this.scene.syncState(
      obs,
      fullState,
      canHumanDiscard,
      new Set(this.tenpaiDiscardMap.keys()),
    );
    this.matchProgressEl.textContent = this.matchProgress.formatHudText();
    this.wallCountEl.innerHTML = `余牌 <strong>${obs.remainingWallCount}</strong>`;

    const snap = this.matchProgress.getSnapshot();
    // Update 4 seat badges
    for (let i = 0; i < 4; i++) {
      const pid = i as PlayerId;
      const pView = obs.players[pid];
      const badge = document.getElementById(`seat-badge-${pid}`)!;
      const isActive = obs.phase !== 'FINISHED' && obs.currentPlayer === pid;
      badge.classList.toggle('active', isActive);

      const score = this.sessionScores[pid];
      const scoreClass = score > 0 ? 'score-pos' : score < 0 ? 'score-neg' : '';
      const scoreText = score > 0 ? `+${score}` : `${score}`;
      const windChar = WIND_LABELS[pView.seatWind]!;
      const dealerLabel = snap.lianZhuangCount > 0 ? `连${snap.lianZhuangCount}庄` : '庄';
      const dealerHtml =
        pid === obs.dealerId ? `<span class="dealer-tag">${dealerLabel}</span>` : '';
      const displayFlowers = this.calculateDisplayFlowers(obs, pid);

      badge.innerHTML = `
        <div class="seat-row">
          <span class="seat-name">${this.getLocalSeatDisplayName(pid)} · ${windChar}</span>
          ${dealerHtml}
        </div>
        <div class="seat-meta">
          <span>🌸 ${displayFlowers}花</span>
          <span>副露 ${pView.melds.length}</span>
          <span class="${scoreClass}">${scoreText}</span>
        </div>
      `;
    }

    // Update ChengBao warning HUD
    this.renderChengBaoHud(obs.feedMatrix, obs.config.chengBaoThreshold);

    // Update human action buttons, tenpai panel & discard hint
    this.renderHumanActionBar(humanLegal);
    this.renderTenpaiPanel(null);
    this.turnHintEl.classList.toggle('hidden', !canHumanDiscard);
  }

  /**
   * Calculates visible flower count for seat HUD display:
   * - Flower tiles (with 正花 doubling & 四花齐)
   * - Exposed melds (碰字牌=1, 字牌明/补杠=3, 字牌暗杠=4, 普通明杠=1, 普通暗杠=2)
   * - For self (seat 0): concealed honor triplets in hand (东南西北中发 暗刻 = 2花 each)
   */
  private calculateDisplayFlowers(obs: PlayerObservation, pid: PlayerId): number {
    const pView = obs.players[pid];
    const s = obs.config.scoring;
    let total = 0;

    // 1. Flower tiles + 正花
    for (const f of pView.flowers) {
      if (s.enableSeatFlower && isSeatFlower(f, pView.seatWind)) {
        total += s.seatFlowerValue;
      } else {
        total += s.flowerTileValue;
      }
    }

    // 2. 四花齐
    if (s.fourFlowerSetBonus > 0 && pView.flowers.length >= 4) {
      const fSet = new Set(pView.flowers);
      if (
        fSet.has(TILE.SPRING) &&
        fSet.has(TILE.SUMMER) &&
        fSet.has(TILE.AUTUMN) &&
        fSet.has(TILE.WINTER)
      ) {
        total += s.fourFlowerSetBonus;
      }
      if (
        fSet.has(TILE.PLUM) &&
        fSet.has(TILE.ORCHID) &&
        fSet.has(TILE.BAMBOO) &&
        fSet.has(TILE.CHRYSANTHEMUM)
      ) {
        total += s.fourFlowerSetBonus;
      }
      if (pView.flowers.filter((f) => f === TILE.BAI).length === 4) {
        total += s.fourFlowerSetBonus;
      }
    }

    // 3. Melds (碰/明杠/补杠/暗杠)
    for (const m of pView.melds) {
      const t = m.tiles[0]!;
      if (t < 0) continue; // Opponent concealed AN_GANG stays hidden
      if (isDragonTile(t)) {
        if (m.type === 'PENG') total += s.dragonMingKe;
        else if (m.type === 'AN_GANG') total += s.dragonAnGang;
        else total += s.dragonMingGang;
      } else if (isWindTile(t)) {
        const relevant =
          !s.onlySeatOrRoundWind ||
          t - TILE.EAST === pView.seatWind ||
          t - TILE.EAST === obs.roundWind;
        if (relevant) {
          if (m.type === 'PENG') total += s.windMingKe;
          else if (m.type === 'AN_GANG') total += s.windAnGang;
          else total += s.windMingGang;
        }
      } else if (isSuitedTile(t)) {
        if (m.type === 'AN_GANG') total += s.normalAnGang;
        else if (m.type === 'MING_GANG' || m.type === 'BU_GANG') total += s.normalMingGang;
      }
    }

    // 4. Own concealed honor triplets (手中东南西北/中/发暗刻 = 2花)
    if (pid === 0) {
      const handCounts = countTiles(obs.myHand);
      for (let t = TILE.EAST; t <= TILE.FA; t++) {
        if (handCounts[t]! >= 3) {
          if (isDragonTile(t)) {
            total += s.dragonAnKe;
          } else if (isWindTile(t)) {
            const relevant =
              !s.onlySeatOrRoundWind ||
              t - TILE.EAST === pView.seatWind ||
              t - TILE.EAST === obs.roundWind;
            if (relevant) total += s.windAnKe;
          }
        }
      }
    }

    return total;
  }

  private buildWaitInfos(
    concealed13: readonly TileKind[],
    obs: PlayerObservation,
    visibleCounts: readonly number[],
  ): WaitTileInfo[] {
    const me = obs.players[0];
    const waits = getWaitingTiles(concealed13, me.melds.length, obs.config.allowSevenPairs);
    if (waits.length === 0) return [];

    return waits.map((waitTile) => {
      const remaining = Math.max(0, 4 - visibleCounts[waitTile]!);
      const testHand = [...concealed13, waitTile];
      const dianPaoScore = evaluateWinningHand({
        concealedTiles: testHand,
        melds: me.melds,
        flowers: me.flowers,
        winningTile: waitTile,
        winType: 'DIAN_PAO',
        seatWind: me.seatWind,
        roundWind: obs.roundWind,
        isAfterKong: false,
        isLastTile: false,
        allowSevenPairs: obs.config.allowSevenPairs,
        scoring: obs.config.scoring,
      });
      const canDianPao =
        dianPaoScore !== null &&
        meetsWinThreshold(dianPaoScore, 'DIAN_PAO', obs.config.scoring);

      const ziMoScore = evaluateWinningHand({
        concealedTiles: testHand,
        melds: me.melds,
        flowers: me.flowers,
        winningTile: waitTile,
        winType: 'ZIMO',
        seatWind: me.seatWind,
        roundWind: obs.roundWind,
        isAfterKong: false,
        isLastTile: false,
        allowSevenPairs: obs.config.allowSevenPairs,
        scoring: obs.config.scoring,
      });
      const canZiMo =
        ziMoScore !== null &&
        meetsWinThreshold(ziMoScore, 'ZIMO', obs.config.scoring);

      const flowers = canDianPao
        ? dianPaoScore.cappedTotal
        : (ziMoScore?.cappedTotal ?? 1);

      const statusTag: WaitTileInfo['statusTag'] = canDianPao
        ? 'CAN_CHONG'
        : canZiMo
          ? 'ZIMO_ONLY'
          : 'NEED_FLOWER';

      return {
        tile: waitTile,
        remaining,
        flowers,
        statusTag,
      };
    });
  }

  private updateTenpaiAnalysis(obs: PlayerObservation, canHumanDiscard: boolean): void {
    this.tenpaiDiscardMap.clear();
    this.currentWaits = [];

    if (obs.phase === 'FINISHED') return;

    const visibleCounts = buildVisibleCounts(obs);

    if (canHumanDiscard && obs.myHand.length % 3 === 2) {
      const checked = new Set<TileKind>();
      for (let i = 0; i < obs.myHand.length; i++) {
        const discardTile = obs.myHand[i]!;
        if (checked.has(discardTile)) continue;
        checked.add(discardTile);

        const remainingHand = [...obs.myHand];
        remainingHand.splice(i, 1);
        const infos = this.buildWaitInfos(remainingHand, obs, visibleCounts);
        if (infos.length > 0) {
          this.tenpaiDiscardMap.set(discardTile, infos);
        }
      }
    } else if (obs.myHand.length % 3 === 1) {
      this.currentWaits = this.buildWaitInfos(obs.myHand, obs, visibleCounts);
    }
  }

  private handleHumanTilePreview(tile: TileKind | null): void {
    this.renderTenpaiPanel(tile);
  }

  private renderTenpaiPanel(previewDiscardTile: TileKind | null): void {
    // Avoid overlapping with the 吃/碰/杠/胡 action bar
    if (this.hasSpecialActionBar) {
      this.tenpaiPanelEl.classList.add('hidden');
      return;
    }

    let labelHtml = '';
    let waits: WaitTileInfo[] = [];

    if (previewDiscardTile !== null && this.tenpaiDiscardMap.has(previewDiscardTile)) {
      const previewUrl = getTileFaceDataUrl(previewDiscardTile);
      labelHtml = `<span class="tenpai-label">打<img class="tenpai-preview-img" src="${previewUrl}" alt="" />可听</span>`;
      waits = this.tenpaiDiscardMap.get(previewDiscardTile)!;
    } else if (this.currentWaits.length > 0) {
      labelHtml = '<span class="tenpai-label">听牌</span>';
      waits = this.currentWaits;
    }

    if (waits.length === 0) {
      this.tenpaiPanelEl.classList.add('hidden');
      return;
    }

    const chips = waits
      .map((w) => {
        const tileUrl = getTileFaceDataUrl(w.tile);
        const leftClass = w.remaining === 0 ? 'tile-left zero' : 'tile-left';
        const tagHtml =
          w.statusTag === 'ZIMO_ONLY'
            ? '<span class="zimo-tag">仅自摸</span>'
            : w.statusTag === 'NEED_FLOWER'
              ? '<span class="zimo-tag">缺花</span>'
              : '';
        return `
          <div class="tenpai-chip">
            <img class="tenpai-tile-img" src="${tileUrl}" alt="" />
            <div class="tenpai-chip-meta">
              <span class="${leftClass}">剩${w.remaining}张</span>
              <span class="tile-flowers">${w.flowers}花</span>
              ${tagHtml}
            </div>
          </div>
        `;
      })
      .join('');

    this.tenpaiPanelEl.innerHTML = `${labelHtml}${chips}`;
    this.tenpaiPanelEl.classList.remove('hidden');
  }

  private renderChengBaoHud(
    feedMatrix: readonly (readonly number[])[],
    threshold: number,
  ): void {
    if (threshold <= 0) {
      this.chengBaoHudEl.innerHTML = '';
      return;
    }
    const pills: string[] = [];
    for (let a = 0; a < 4; a++) {
      for (let b = 0; b < 4; b++) {
        if (a === b) continue;
        const count = feedMatrix[a]?.[b] ?? 0;
        if (count >= threshold) {
          pills.push(
            `<div class="chengbao-pill locked">🔒 承包锁定：${SEAT_NAMES[a]} 包赔 ${SEAT_NAMES[b]}（${count}副）</div>`,
          );
        } else if (count === threshold - 1) {
          pills.push(
            `<div class="chengbao-pill">⚠ 承包预警：${SEAT_NAMES[a]} 已喂 ${SEAT_NAMES[b]} ${count} 副，再喂 1 副将承包！</div>`,
          );
        }
      }
    }
    this.chengBaoHudEl.innerHTML = pills.join('');
  }

  private renderHumanActionBar(legalActions: Action[]): void {
    // Only show action bar for non-discard actions (HU, CHI, PENG, GANG, PASS)
    const specialActions = legalActions.filter((a) => a.type !== 'DISCARD');
    this.hasSpecialActionBar = specialActions.length > 0;
    if (specialActions.length === 0) {
      this.actionBarEl.classList.add('hidden');
      this.actionBarEl.innerHTML = '';
      return;
    }

    this.actionBarEl.classList.remove('hidden');
    this.actionBarEl.innerHTML = '';

    for (const action of specialActions) {
      const btn = document.createElement('button');
      btn.className = 'action-btn';

      if (action.type === 'HU') {
        btn.classList.add('hu');
        btn.textContent =
          action.winType === 'ZIMO'
            ? '自摸'
            : action.winType === 'QIANG_GANG'
              ? '抢杠胡'
              : '胡';
      } else if (
        action.type === 'MING_GANG' ||
        action.type === 'AN_GANG' ||
        action.type === 'BU_GANG'
      ) {
        btn.classList.add('gang');
        btn.textContent =
          action.type === 'AN_GANG'
            ? `暗杠 ${tileToString(action.tile)}`
            : action.type === 'BU_GANG'
              ? `补杠 ${tileToString(action.tile)}`
              : '杠';
      } else if (action.type === 'PENG') {
        btn.classList.add('peng');
        btn.textContent = '碰';
      } else if (action.type === 'CHI') {
        btn.classList.add('chi');
        const seqLabel = action.meldTiles.map((t) => tileToString(t)).join('');
        btn.textContent = `吃 ${seqLabel}`;
      } else if (action.type === 'PASS') {
        btn.classList.add('pass');
        btn.textContent = '过';
      }

      btn.addEventListener('click', () => {
        if (this.mode === 'lan') {
          this.sendLanAction(action);
        } else {
          this.applyActionWithVfx(action);
        }
      });
      this.actionBarEl.appendChild(btn);
    }
  }

  private sendLanAction(localAction: Action): void {
    if (!this.lanClient) return;
    const absAction = rotateActionToAbsolute(localAction, this.lanMySeat);
    this.lanClient.send({ type: 'PLAYER_ACTION', action: absAction });
  }

  private handleHumanDiscard(tile: TileKind): void {
    if (this.mode === 'lan') {
      if (!this.lanSnapshot) return;
      const localLegal = this.lanSnapshot.legalActions.map((a) =>
        rotateActionToLocal(a, this.lanMySeat),
      );
      const discardAction = localLegal.find((a) => a.type === 'DISCARD' && a.tile === tile);
      if (!discardAction) return;
      this.sendLanAction(discardAction);
      return;
    }

    if (!this.engine) return;
    const legal = this.engine.getLegalActions(0);
    const discardAction = legal.find((a) => a.type === 'DISCARD' && a.tile === tile);
    if (!discardAction) return;
    this.applyActionWithVfx(discardAction);
  }

  private applyActionWithVfx(action: Action): void {
    if (!this.engine || !this.matchProgress) return;
    const prevState = this.engine.getState();
    const nextState = this.engine.step(action);

    this.triggerActionVfx(action, prevState, nextState);
    this.syncView();

    if (this.engine.isFinished()) {
      const result = this.engine.getResult()!;
      const winnerSet = new Set(result.winners.map((w) => w.winnerId));
      for (const i of [0, 1, 2, 3] as const) {
        this.sessionScores[i] += result.scoreDeltas[i];
        if (winnerSet.has(i)) {
          this.noWinStreaks[i] = 0;
        } else {
          this.noWinStreaks[i] += 1;
        }
      }
      const rotation = this.matchProgress.recordHandResult(result);
      this.syncView();
      this.persistSoloSnapshot();
      window.setTimeout(() => {
        this.showResultModal(result, rotation);
      }, 950);
      return;
    }

    this.persistSoloSnapshot();
    this.driveLoop();
  }

  private triggerActionVfx(action: Action, prev: GameState, next: GameState): void {
    // 1. Sound + Calligraphy Callout for the action itself
    if (action.type === 'DISCARD') {
      this.sound.playDiscard();
    } else if (action.type === 'CHI') {
      this.sound.playChi();
      this.spawnCallout('吃', action.playerId, 'action');
    } else if (action.type === 'PENG') {
      this.sound.playPeng();
      this.spawnCallout('碰', action.playerId, 'action');
    } else if (
      action.type === 'MING_GANG' ||
      action.type === 'AN_GANG' ||
      action.type === 'BU_GANG'
    ) {
      this.sound.playGang();
      const label =
        action.type === 'AN_GANG' ? '暗杠' : action.type === 'BU_GANG' ? '补杠' : '杠';
      this.spawnCallout(label, action.playerId, 'action');
    } else if (action.type === 'HU') {
      this.sound.playHu();
      const label =
        action.winType === 'ZIMO'
          ? '自摸'
          : action.winType === 'QIANG_GANG'
            ? '抢杠胡'
            : '胡';
      this.spawnCallout(label, action.playerId, 'hu');
    }

    // 2. Detect newly drawn flower replacements (补花动画 + 文字提示)
    for (let pid = 0; pid < 4; pid++) {
      const oldLen = prev.players[pid]!.flowers.length;
      const newFlowers = next.players[pid]!.flowers;
      if (newFlowers.length > oldLen) {
        const added = newFlowers.length - oldLen;
        for (let k = oldLen; k < newFlowers.length; k++) {
          this.scene.triggerFlowerEffect(pid as PlayerId, newFlowers[k]!, k);
        }
        this.sound.playFlower();
        this.spawnCallout(`补花 +${added}`, pid as PlayerId, 'flower');
      }
    }

    // 3. Detect ChengBao threshold crossings (only when enabled)
    const threshold = next.config.chengBaoThreshold;
    if (threshold > 0) {
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          const prevCount = prev.feedMatrix[a]![b]!;
          const nextCount = next.feedMatrix[a]![b]!;
          if (nextCount > prevCount) {
            if (nextCount === threshold) {
              this.sound.playChengBaoWarning();
              this.spawnCallout('承包锁定', 'center', 'chengbao');
            } else if (nextCount === threshold - 1) {
              this.sound.playChengBaoWarning();
            }
          }
        }
      }
    }
  }

  private spawnCallout(
    text: string,
    position: PlayerId | 'center',
    variant: 'action' | 'hu' | 'flower' | 'chengbao',
  ): void {
    const el = document.createElement('div');
    el.className = `vfx-callout vfx-pos-${position} ${variant}`;
    el.textContent = text;
    this.vfxLayerEl.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 1200);
  }

  /**
   * Advances AI turns automatically with a natural 500ms-800ms thinking delay,
   * pausing whenever human player (seat 0) has a decision to make.
   */
  private driveLoop(): void {
    if (!this.engine || this.engine.isFinished()) return;

    const activePlayers = this.engine.getActivePlayers();
    if (activePlayers.length === 0) return;

    // Wait for human player if seat 0 is active
    if (activePlayers.includes(0)) {
      this.syncView();
      return;
    }

    const aiSeat = activePlayers[0]!;
    const aiAgent = this.aiAgents[aiSeat];
    if (!aiAgent) return;

    const token = this.runToken;
    // Natural thinking delay: 500ms - 800ms
    const delayMs = 500 + Math.floor(Math.random() * 300);

    this.clearAiTimer();
    this.aiTimerId = window.setTimeout(() => {
      void (async () => {
        if (token !== this.runToken || !this.engine || this.engine.isFinished()) return;
        const obs = this.engine.getObservation(aiSeat);
        const legal = this.engine.getLegalActions(aiSeat);
        if (legal.length === 0) return;
        const chosen = await aiAgent.chooseAction(obs, legal);
        if (token !== this.runToken || !this.engine || this.engine.isFinished()) return;
        this.applyActionWithVfx(chosen);
      })();
    }, delayMs);
  }

  private showResultModal(result: GameResult, rotation: HandRotationOutcome): void {
    const snap =
      this.mode === 'lan'
        ? this.lanSnapshot?.matchProgress
        : this.matchProgress?.getSnapshot();
    const rotationNote = rotation.matchFinished
      ? `🎉 全部 ${snap?.totalJiangs ?? 1} 将（${(snap?.totalJiangs ?? 1) * 4} 圈）已打完！`
      : rotation.dealerStayed
        ? `庄家 ${this.getLocalSeatDisplayName(rotation.nextDealerId)} 继续连庄`
        : `逆时针下庄 → 轮到 ${this.getLocalSeatDisplayName(rotation.nextDealerId)} 坐庄`;

    if (result.isDraw) {
      this.resultTitleEl.textContent = rotation.matchFinished ? '整场完赛 · 荒庄流局' : '荒庄流局';
      this.resultSubtitleEl.textContent = `第 ${snap?.handNumber ?? 1} 局 · ${rotationNote}`;
      this.resultBodyEl.innerHTML = this.renderScoreSummaryGrid(result.scoreDeltas);
    } else {
      const winnerNames = result.winners
        .map((w) => this.getLocalSeatDisplayName(w.winnerId))
        .join('、');
      this.resultTitleEl.textContent = rotation.matchFinished
        ? `整场完赛 · ${winnerNames} 胡牌！`
        : `${winnerNames} 胡牌！`;
      this.resultSubtitleEl.textContent = `第 ${snap?.handNumber ?? 1} 局 · ${rotationNote}`;

      const blocks = result.winners.map((w) => {
        const winTypeLabel =
          w.winType === 'ZIMO'
            ? '自摸'
            : w.winType === 'QIANG_GANG'
              ? `抢杠胡（${this.getLocalSeatDisplayName(w.fromPlayer)}）`
              : `点炮（${this.getLocalSeatDisplayName(w.fromPlayer)}）`;

        const extraTags: string[] = [];
        extraTags.push(`<span class="tag-badge">${winTypeLabel}</span>`);
        if (w.isQiangGangBaoPei) {
          extraTags.push(`<span class="tag-badge danger">抢杠包赔三家</span>`);
        } else if (w.chengBaoPayer !== null) {
          extraTags.push(
            `<span class="tag-badge danger">承包：${this.getLocalSeatDisplayName(w.chengBaoPayer)} 包赔三家</span>`,
          );
        }

        const itemCards = w.score.items
          .map(
            (item) =>
              `<div class="flower-item"><span>${item.name}</span><strong>+${item.flowers}花</strong></div>`,
          )
          .join('');

        const capNote =
          w.score.rawTotal > w.score.cappedTotal
            ? `（原 ${w.score.rawTotal} 花，封顶 ${w.score.cappedTotal} 花）`
            : `（共 ${w.score.cappedTotal} 花）`;

        return `
          <div class="winner-block">
            <div class="winner-head">
              <span class="winner-title">${this.getLocalSeatDisplayName(w.winnerId)} · 胡 ${tileToString(w.winningTile)} ${capNote}</span>
              <div class="winner-tags">${extraTags.join('')}</div>
            </div>
            <div class="flower-grid">${itemCards}</div>
          </div>
        `;
      });

      this.resultBodyEl.innerHTML = blocks.join('') + this.renderScoreSummaryGrid(result.scoreDeltas);
    }

    this.nextRoundBtn.textContent = rotation.matchFinished ? '开启新一场' : '下一局';
    this.resultModal.classList.remove('hidden');
  }

  private renderScoreSummaryGrid(deltas: readonly [number, number, number, number]): string {
    const boxes = ([0, 1, 2, 3] as const).map((pid) => {
      const d = deltas[pid];
      const cls = d > 0 ? 'score-pos' : d < 0 ? 'score-neg' : '';
      const dStr = d > 0 ? `+${d}` : `${d}`;
      const total = this.getLocalSessionScore(pid);
      const tStr = total > 0 ? `+${total}` : `${total}`;
      return `
        <div class="player-score-box">
          <div>${this.getLocalSeatDisplayName(pid)}</div>
          <div class="delta ${cls}">${dStr}</div>
          <div style="color:var(--text-muted);font-size:11px;">累计 ${tStr}</div>
        </div>
      `;
    });
    return `<div class="score-summary-row">${boxes.join('')}</div>`;
  }

  public dispose(): void {
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
    this.lanClient?.disconnect();
    this.clearAiTimer();
    this.scene.dispose();
  }
}
