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
import { SoundManager } from './audio.js';
import {
  MatchProgress,
  type HandRotationOutcome,
} from './match-progress.js';
import { loadBrowserOnnxSession } from './onnx-loader.js';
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

  public constructor(canvasContainer: HTMLElement) {
    this.sound = new SoundManager();
    this.aiAgents = this.createAiAgents(this.settings.aiDifficulty, this.settings.useOnnx);

    this.scene = new MahjongTableScene(canvasContainer, {
      onTileDiscard: (tile) => this.handleHumanDiscard(tile),
      onTileSelect: () => this.sound.playSelect(),
      onTilePreview: (tile) => this.handleHumanTilePreview(tile),
    });

    this.bindUiEvents();
    this.updateRuleSummary();
    // Always let the user confirm AI difficulty and total 将 before dealing the first hand
    this.openConfigModal(true);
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
      this.openConfigModal(false);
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
      this.startNewMatch();
    });

    document.getElementById('btn-result-config')!.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      this.openConfigModal(false);
    });

    this.nextRoundBtn.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      if (this.matchProgress?.isMatchFinished()) {
        this.openConfigModal(false);
      } else {
        this.startNewRound();
      }
    });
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

    if (isFirstHandOfMatch) {
      this.spawnCallout(`定庄：${SEAT_NAMES[snap.currentDealerId]}`, 'center', 'flower');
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
          <span class="seat-name">${SEAT_NAMES[pid]} · ${windChar}</span>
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
        this.applyActionWithVfx(action);
      });
      this.actionBarEl.appendChild(btn);
    }
  }

  private handleHumanDiscard(tile: TileKind): void {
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
      window.setTimeout(() => {
        this.showResultModal(result, rotation);
      }, 950);
      return;
    }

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
    const snap = this.matchProgress?.getSnapshot();
    const rotationNote = rotation.matchFinished
      ? `🎉 全部 ${snap?.totalJiangs ?? 1} 将（${(snap?.totalJiangs ?? 1) * 4} 圈）已打完！`
      : rotation.dealerStayed
        ? `庄家 ${SEAT_NAMES[rotation.nextDealerId]} 继续连庄`
        : `逆时针下庄 → 轮到 ${SEAT_NAMES[rotation.nextDealerId]} 坐庄`;

    if (result.isDraw) {
      this.resultTitleEl.textContent = rotation.matchFinished ? '整场完赛 · 荒庄流局' : '荒庄流局';
      this.resultSubtitleEl.textContent = `第 ${snap?.handNumber ?? 1} 局 · ${rotationNote}`;
      this.resultBodyEl.innerHTML = this.renderScoreSummaryGrid(result.scoreDeltas);
    } else {
      const winnerNames = result.winners.map((w) => SEAT_NAMES[w.winnerId]).join('、');
      this.resultTitleEl.textContent = rotation.matchFinished
        ? `整场完赛 · ${winnerNames} 胡牌！`
        : `${winnerNames} 胡牌！`;
      this.resultSubtitleEl.textContent = `第 ${snap?.handNumber ?? 1} 局 · ${rotationNote}`;

      const blocks = result.winners.map((w) => {
        const winTypeLabel =
          w.winType === 'ZIMO'
            ? '自摸'
            : w.winType === 'QIANG_GANG'
              ? `抢杠胡（${SEAT_NAMES[w.fromPlayer]}）`
              : `点炮（${SEAT_NAMES[w.fromPlayer]}）`;

        const extraTags: string[] = [];
        extraTags.push(`<span class="tag-badge">${winTypeLabel}</span>`);
        if (w.isQiangGangBaoPei) {
          extraTags.push(`<span class="tag-badge danger">抢杠包赔三家</span>`);
        } else if (w.chengBaoPayer !== null) {
          extraTags.push(
            `<span class="tag-badge danger">承包：${SEAT_NAMES[w.chengBaoPayer]} 包赔三家</span>`,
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
              <span class="winner-title">${SEAT_NAMES[w.winnerId]} · 胡 ${tileToString(w.winningTile)} ${capNote}</span>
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
      const total = this.sessionScores[pid];
      const tStr = total > 0 ? `+${total}` : `${total}`;
      return `
        <div class="player-score-box">
          <div>${SEAT_NAMES[pid]}</div>
          <div class="delta ${cls}">${dStr}</div>
          <div style="color:var(--text-muted);font-size:11px;">累计 ${tStr}</div>
        </div>
      `;
    });
    return `<div class="score-summary-row">${boxes.join('')}</div>`;
  }

  public dispose(): void {
    this.clearAiTimer();
    this.scene.dispose();
  }
}
