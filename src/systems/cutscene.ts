import type { CutsceneStep } from '../data/cutscenes/types';

/** How long a step holds up the next one (ms). `say` waits for the player instead. */
export function stepDuration(step: CutsceneStep): number {
  return 'ms' in step ? step.ms : 0;
}

function runsAlongside(step: CutsceneStep): boolean {
  return 'async' in step && step.async === true;
}

/**
 * Plays a cutscene's steps in order, by time. It only says which steps start when; the
 * scene does them. Kept free of Phaser so the timing can be unit-tested.
 */
export class CutsceneRunner {
  private index = 0;
  private leftMs = 0;
  private waitingForTalk = false;

  constructor(private readonly steps: readonly CutsceneStep[]) {}

  get finished(): boolean {
    return this.index >= this.steps.length && this.leftMs <= 0 && !this.waitingForTalk;
  }

  /** Moves time on and returns the steps that start now, in order. */
  update(delta: number): CutsceneStep[] {
    const started: CutsceneStep[] = [];
    if (this.waitingForTalk) return started;
    this.leftMs -= delta;
    while (this.leftMs <= 0 && this.index < this.steps.length) {
      const step = this.steps[this.index++] as CutsceneStep;
      started.push(step);
      if (step.kind === 'say') {
        this.waitingForTalk = true;
        this.leftMs = 0;
        break;
      }
      // Time left over from a long frame carries into the next step, so timing doesn't drift.
      if (!runsAlongside(step)) this.leftMs += stepDuration(step);
    }
    if (this.index >= this.steps.length) this.leftMs = Math.max(this.leftMs, 0);
    return started;
  }

  /** The conversation a `say` step opened has been read to the end. */
  talkFinished(): void {
    this.waitingForTalk = false;
  }

  /** Jumps to the end (the player skipped the cutscene). */
  skip(): void {
    this.index = this.steps.length;
    this.leftMs = 0;
    this.waitingForTalk = false;
  }
}
