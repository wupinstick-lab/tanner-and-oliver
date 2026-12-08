import { TITLE_CONFIRM_OPTIONS, TITLE_MAIN_OPTIONS, type TitleOption } from '../data/title';

/** What the Title screen should start once the player has chosen. */
export type TitleStart = 'continue' | 'new_game';

/**
 * The Title screen's choices. Without a save there is nothing to choose: any press starts
 * a new game. With one, the player picks Continue or New game, and New game asks "Start
 * over?" before the save is erased.
 */
export class TitleMenu {
  private page: 'main' | 'confirm' = 'main';
  private index = 0;

  constructor(readonly hasSave: boolean) {}

  get confirming(): boolean {
    return this.page === 'confirm';
  }

  get selected(): number {
    return this.index;
  }

  get options(): readonly TitleOption[] {
    if (!this.hasSave) return [];
    return this.confirming ? TITLE_CONFIRM_OPTIONS : TITLE_MAIN_OPTIONS;
  }

  /** Up/down; wraps round so either way reaches the other option. */
  move(step: 1 | -1): void {
    const count = this.options.length;
    if (count === 0) return;
    this.index = (this.index + step + count) % count;
  }

  /** Chooses the selected option, or the one tapped. Returns what to start, if anything. */
  choose(index = this.index): TitleStart | null {
    if (!this.hasSave) return 'new_game';
    const option = this.options[index];
    if (!option) return null;
    switch (option.action) {
      case 'continue':
        return 'continue';
      case 'new_game':
        this.page = 'confirm';
        this.index = 0;
        return null;
      case 'confirm_yes':
        return 'new_game';
      case 'confirm_no':
        this.back();
        return null;
    }
  }

  /** Leaves "Start over?" without erasing anything, back on New game. */
  back(): void {
    if (!this.confirming) return;
    this.page = 'main';
    this.index = TITLE_MAIN_OPTIONS.findIndex((o) => o.action === 'new_game');
  }
}
