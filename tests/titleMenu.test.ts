import { describe, expect, it } from 'vitest';
import { TitleMenu } from '../src/systems/titleMenu';
import { TITLE_LAYOUT, TITLE_WORDS } from '../src/data/title';
import { GAME_WIDTH } from '../src/data/constants';
import { DIALOGUE_CHAR_WIDTH } from '../src/data/dialogueBox';

describe('TitleMenu', () => {
  it('starts a new game at once when there is no save', () => {
    const menu = new TitleMenu(false);
    expect(menu.options).toEqual([]);
    expect(menu.choose()).toBe('new_game');
  });

  it('continues the saved game', () => {
    const menu = new TitleMenu(true);
    expect(menu.options.map((o) => o.label)).toEqual(['Continue', 'New game']);
    expect(menu.choose()).toBe('continue');
  });

  it('asks before a new game erases the save, with No picked first', () => {
    const menu = new TitleMenu(true);
    menu.move(1);
    expect(menu.choose()).toBeNull();
    expect(menu.confirming).toBe(true);
    expect(menu.options[menu.selected]?.label).toBe('No');
    menu.move(1);
    expect(menu.choose()).toBe('new_game');
  });

  it('goes back to New game when the player says no', () => {
    const menu = new TitleMenu(true);
    expect(menu.choose(1)).toBeNull();
    expect(menu.choose()).toBeNull();
    expect(menu.confirming).toBe(false);
    expect(menu.options[menu.selected]?.label).toBe('New game');
  });

  it('wraps round when moving past either end', () => {
    const menu = new TitleMenu(true);
    menu.move(-1);
    expect(menu.selected).toBe(1);
    menu.move(1);
    expect(menu.selected).toBe(0);
  });

  it('leaves "Start over?" with back without erasing anything', () => {
    const menu = new TitleMenu(true);
    menu.choose(1);
    menu.back();
    expect(menu.confirming).toBe(false);
  });

  it('fits its words on their plates', () => {
    const { menuX, menuWidth, platePadding } = TITLE_LAYOUT;
    const room = menuWidth - platePadding * 2;
    for (const line of TITLE_WORDS.confirm.split('\n')) {
      expect(line.length * DIALOGUE_CHAR_WIDTH).toBeLessThanOrEqual(room);
    }
    expect(menuX + menuWidth / 2).toBeLessThan(GAME_WIDTH);
    const promptWidth = TITLE_WORDS.start.length * DIALOGUE_CHAR_WIDTH + platePadding * 2;
    expect(promptWidth).toBeLessThan(GAME_WIDTH);
  });
});
