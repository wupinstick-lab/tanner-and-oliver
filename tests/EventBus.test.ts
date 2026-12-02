import { describe, expect, it } from 'vitest';
import { EventBus, type GameEvents } from '../src/core/EventBus';

describe('EventBus', () => {
  it('delivers payloads to subscribers', () => {
    const bus = new EventBus<GameEvents>();
    const rooms: string[] = [];
    bus.on('room_entered', ({ room }) => rooms.push(room));
    bus.emit('room_entered', { room: 'village' });
    expect(rooms).toEqual(['village']);
  });

  it('stops delivering after unsubscribe', () => {
    const bus = new EventBus<GameEvents>();
    let count = 0;
    const off = bus.on('stats_changed', () => count++);
    bus.emit('stats_changed', undefined);
    off();
    bus.emit('stats_changed', undefined);
    expect(count).toBe(1);
  });

  it('lets a handler unsubscribe itself mid-emit', () => {
    const bus = new EventBus<GameEvents>();
    const calls: string[] = [];
    const off = bus.on('stats_changed', () => {
      calls.push('a');
      off();
    });
    bus.on('stats_changed', () => calls.push('b'));
    bus.emit('stats_changed', undefined);
    bus.emit('stats_changed', undefined);
    expect(calls).toEqual(['a', 'b', 'b']);
  });
});
