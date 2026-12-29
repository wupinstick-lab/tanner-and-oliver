import { describe, expect, it } from 'vitest';
import { PICKUPS } from '../src/data/pickups';
import { ITEMS } from '../src/data/items';
import { SPRITE_SHEETS } from '../src/data/sprites';

describe('pickups', () => {
  it.each(Object.entries(PICKUPS))('%s gives known items and has a sensible size', (_, def) => {
    // A small key, a heart container, a piece of heart or bombs give no items; everything else gives at least one.
    const noItems = ['smallKey', 'heartContainer', 'heartPiece', 'bombs'].some((k) => k in def);
    expect(def.items.length > 0).toBe(!noItems);
    for (const item of def.items) expect(Object.keys(ITEMS)).toContain(item);
    expect(def.size).toBeGreaterThan(0);
    expect(def.groundY).toBeGreaterThanOrEqual(0);
  });

  it.each(Object.entries(PICKUPS))('%s shine is a loaded one-shot sheet', (_, def) => {
    if (!('shine' in def)) return;
    const sheet = SPRITE_SHEETS.find((s) => s.key === def.shine.sheet);
    expect(sheet?.once).toBe(true);
    expect(def.shine.everyMs).toBeGreaterThan(0);
  });

  it('the Hero’s Gear gives both the sword and the shield', () => {
    expect(PICKUPS['sword-and-shield'].items).toEqual(['sword', 'shield']);
  });
});
