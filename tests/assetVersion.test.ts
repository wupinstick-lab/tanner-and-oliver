import { describe, expect, it } from 'vitest';
import { BUILD_ID, withVersion } from '../src/core/assetVersion';

describe('asset version', () => {
  it('asks for a file with the build id, so a new build never gets an old copy', () => {
    expect(withVersion('assets/maps/pebble-cove.tmj', 'abc')).toBe(
      'assets/maps/pebble-cove.tmj?v=abc',
    );
    expect(withVersion('a.png?x=1', 'abc')).toBe('a.png?x=1&v=abc');
  });

  it('leaves pictures already in memory alone', () => {
    expect(withVersion('data:image/png;base64,AA', 'abc')).toBe('data:image/png;base64,AA');
    expect(withVersion('blob:http://x/1', 'abc')).toBe('blob:http://x/1');
  });

  it('has a build id', () => {
    expect(BUILD_ID).toMatch(/^\w+$/);
  });
});
