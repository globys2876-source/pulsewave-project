import { describe, expect, it } from 'vitest';
import { buildShuffledOrder, resolveNextTrackId } from '../store/usePlayerStore';

describe('Queue, Shuffle & Repeat logic', () => {
  const queue = ['t1', 't2', 't3'];

  it('cycles through tracks in normal mode and stops at end when repeat is off', () => {
    expect(
      resolveNextTrackId({
        queueIds: queue,
        shuffleOrder: [],
        currentTrackId: 't1',
        repeatMode: 'off',
        shuffle: false,
        direction: 'next',
      })
    ).toBe('t2');

    expect(
      resolveNextTrackId({
        queueIds: queue,
        shuffleOrder: [],
        currentTrackId: 't3',
        repeatMode: 'off',
        shuffle: false,
        direction: 'next',
      })
    ).toBeNull();
  });

  it('loops to start when repeatMode is all', () => {
    expect(
      resolveNextTrackId({
        queueIds: queue,
        shuffleOrder: [],
        currentTrackId: 't3',
        repeatMode: 'all',
        shuffle: false,
        direction: 'next',
      })
    ).toBe('t1');
  });

  it('repeats current track when repeatMode is one', () => {
    expect(
      resolveNextTrackId({
        queueIds: queue,
        shuffleOrder: [],
        currentTrackId: 't2',
        repeatMode: 'one',
        shuffle: false,
        direction: 'next',
      })
    ).toBe('t2');
  });

  it('keeps all unique tracks starting with current track in shuffle order', () => {
    const shuffled = buildShuffledOrder(queue, 't2');
    expect(shuffled[0]).toBe('t2');
    expect(new Set(shuffled).size).toBe(queue.length);
  });
});
