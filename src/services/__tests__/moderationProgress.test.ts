import { afterEach, describe, expect, it, vi } from 'vitest';
import { startModerationPolling, moderationMessage, isAssetTerminal } from '../moderationProgress';
const asset = { asset_type: 'PHOTO', asset_id: 'a', moderation_status: 'PENDING', ai_status: 'NOT_STARTED' } as any;
afterEach(() => vi.useRealTimers());
describe('moderation progress', () => {
  it('does not complete approved assets until AI completes; inconclusive asks for another image', () => {
    expect(isAssetTerminal({ ...asset, moderation_status: 'APPROVED', ai_status: 'PENDING' })).toBe(false);
    expect(isAssetTerminal({ ...asset, moderation_status: 'APPROVED', ai_status: 'COMPLETED' })).toBe(true);
    expect(isAssetTerminal({ ...asset, moderation_status: 'INCONCLUSIVE' })).toBe(true);
    expect(moderationMessage({ ...asset, moderation_status: 'INCONCLUSIVE' })).toMatch(/different image/i);
  });
  it('retries projection 404, backs off after a minute, and pauses after five minutes', async () => {
    vi.useFakeTimers();
    const states: string[] = [];
    let requests = 0;
    startModerationPolling(async () => { requests++; throw { status: 404 }; }, state => states.push(state), () => true);
    await vi.advanceTimersByTimeAsync(0);
    expect(states).toContain('preparing');
    await vi.advanceTimersByTimeAsync(60000);
    const atMinute = requests;
    await vi.advanceTimersByTimeAsync(9999);
    expect(requests).toBe(atMinute);
    await vi.advanceTimersByTimeAsync(1);
    expect(requests).toBe(atMinute + 1);
    await vi.advanceTimersByTimeAsync(230000);
    expect(states.at(-1)).toBe('paused');
    const atEnd = requests;
    await vi.advanceTimersByTimeAsync(10000);
    expect(requests).toBe(atEnd);
  });
  it('stops on terminal results and ignores in-flight responses after cancellation', async () => {
    vi.useFakeTimers();
    let resolve!: (done: boolean) => void;
    const states: string[] = [];
    const stop = startModerationPolling(() => new Promise(r => { resolve = r; }), state => states.push(state), () => true);
    stop(); resolve(true);
    await vi.advanceTimersByTimeAsync(20000);
    expect(states).toEqual([]);
    startModerationPolling(async () => true, state => states.push(state), () => true);
    await vi.advanceTimersByTimeAsync(0);
    expect(states).toEqual(['complete']);
  });
  it('pauses at five minutes even while a request is in flight', async () => {
    vi.useFakeTimers();
    let resolve!: (done: boolean) => void;
    const states: string[] = [];
    startModerationPolling(() => new Promise(r => { resolve = r; }), state => states.push(state), () => true);
    await vi.advanceTimersByTimeAsync(300000);
    expect(states).toEqual(['paused']);
    resolve(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(states).toEqual(['paused']);
  });
  it('does not query while the page is hidden', async () => {
    vi.useFakeTimers();
    let visible = false;
    let requests = 0;
    const stop = startModerationPolling(async () => { requests++; return false; }, () => {}, () => visible);
    await vi.advanceTimersByTimeAsync(4000);
    expect(requests).toBe(0);
    visible = true;
    await vi.advanceTimersByTimeAsync(2000);
    expect(requests).toBe(1);
    stop();
  });
});
