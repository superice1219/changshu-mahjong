import type { GameResult, PlayerId, WindIndex } from '../core/types.js';

export const ROUND_WIND_NAMES = ['东风圈', '南风圈', '西风圈', '北风圈'] as const;

export interface MatchProgressSnapshot {
  /** Total 将 configured (0 = unlimited). 1 将 = 4 圈 = 16 non-continuation dealer turns. */
  totalJiangs: number;
  /** Random initial dealer chosen on hand 1. */
  initialDealerId: PlayerId;
  /** Current 将 (1-based). */
  currentJiang: number;
  /** Current 圈 wind (0: 东, 1: 南, 2: 西, 3: 北). */
  roundWind: WindIndex;
  /** Which dealer slot within the current 圈 (1..4). */
  dealerInRound: number;
  /** Total hands played so far in this match (including current hand). */
  handNumber: number;
  /** Current dealer seat (0..3). */
  currentDealerId: PlayerId;
  /** Consecutive dealer stays (连庄次数). */
  lianZhuangCount: number;
  /** Number of completed non-continuation dealer rotations (16 per 将). */
  dealerPassesCompleted: number;
  /** True once all configured 将 have finished. */
  isMatchFinished: boolean;
}

export interface HandRotationOutcome {
  dealerStayed: boolean;
  previousDealerId: PlayerId;
  nextDealerId: PlayerId;
  matchFinished: boolean;
}

/**
 * Manages authentic Changshu Mahjong match progression:
 * - Random initial dealer on hand 1
 * - 1 将 = 4 圈 (东/南/西/北), each 圈 = 4 non-continuation dealer turns (16 total per 将)
 * - Dealer stays (连庄) when dealer wins (or on draw), NOT advancing the 圈/将 counter
 * - When a non-dealer wins, dealer passes counter-clockwise: (dealer + 1) % 4 (right-hand player)
 */
export class MatchProgress {
  public readonly totalJiangs: number;
  public readonly initialDealerId: PlayerId;
  private currentDealerId: PlayerId;
  private lianZhuangCount = 0;
  private dealerPassesCompleted = 0;
  private handNumber = 0;

  public constructor(totalJiangs: number, initialDealerId: PlayerId) {
    this.totalJiangs = Math.max(0, Math.floor(totalJiangs));
    this.initialDealerId = initialDealerId;
    this.currentDealerId = initialDealerId;
  }

  public static pickRandomDealer(rng: () => number = Math.random): PlayerId {
    return (Math.floor(rng() * 4) % 4) as PlayerId;
  }

  public static fromSnapshot(snapshot: MatchProgressSnapshot): MatchProgress {
    const progress = new MatchProgress(
      snapshot.totalJiangs,
      snapshot.initialDealerId ?? snapshot.currentDealerId,
    );
    progress.currentDealerId = snapshot.currentDealerId;
    progress.lianZhuangCount = Math.max(0, Math.floor(snapshot.lianZhuangCount));
    progress.dealerPassesCompleted = Math.max(0, Math.floor(snapshot.dealerPassesCompleted));
    progress.handNumber = Math.max(0, Math.floor(snapshot.handNumber));
    return progress;
  }

  public startNextHand(): MatchProgressSnapshot {
    this.handNumber += 1;
    return this.getSnapshot();
  }

  public recordHandResult(result: GameResult): HandRotationOutcome {
    const previousDealerId = this.currentDealerId;
    const dealerWon = result.winners.some((w) => w.winnerId === this.currentDealerId);

    // Dealer stays when dealer wins or on a draw (only a non-dealer win passes the baton)
    if (result.isDraw || dealerWon) {
      this.lianZhuangCount += 1;
      return {
        dealerStayed: true,
        previousDealerId,
        nextDealerId: this.currentDealerId,
        matchFinished: false,
      };
    }

    // Non-dealer won -> counter-clockwise to right-hand player: (dealer + 1) % 4
    this.currentDealerId = ((this.currentDealerId + 1) % 4) as PlayerId;
    this.lianZhuangCount = 0;
    this.dealerPassesCompleted += 1;

    return {
      dealerStayed: false,
      previousDealerId,
      nextDealerId: this.currentDealerId,
      matchFinished: this.isMatchFinished(),
    };
  }

  public isMatchFinished(): boolean {
    return this.totalJiangs > 0 && this.dealerPassesCompleted >= this.totalJiangs * 16;
  }

  public getSnapshot(): MatchProgressSnapshot {
    const finished = this.isMatchFinished();
    const effectivePasses = finished
      ? Math.max(0, this.totalJiangs * 16 - 1)
      : this.dealerPassesCompleted;
    const currentJiang = Math.floor(effectivePasses / 16) + 1;
    const roundWind = (Math.floor((effectivePasses % 16) / 4) % 4) as WindIndex;
    const dealerInRound = (effectivePasses % 4) + 1;

    return {
      totalJiangs: this.totalJiangs,
      initialDealerId: this.initialDealerId,
      currentJiang,
      roundWind,
      dealerInRound,
      handNumber: this.handNumber,
      currentDealerId: this.currentDealerId,
      lianZhuangCount: this.lianZhuangCount,
      dealerPassesCompleted: this.dealerPassesCompleted,
      isMatchFinished: finished,
    };
  }

  public formatHudText(): string {
    const s = this.getSnapshot();
    const windName = ROUND_WIND_NAMES[s.roundWind];
    const jiangPart =
      s.totalJiangs > 0 ? `第${s.currentJiang}/${s.totalJiangs}将` : `第${s.currentJiang}将`;
    const lianPart = s.lianZhuangCount > 0 ? ` · 连${s.lianZhuangCount}庄` : '';
    return `${jiangPart} · ${windName}(${s.dealerInRound}/4)${lianPart}`;
  }
}
