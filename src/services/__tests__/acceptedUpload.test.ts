import { describe, expect, it, vi } from 'vitest';
import { effectScope, ref, nextTick } from 'vue';
import { useAcceptedUpload } from '../../composables/useAcceptedUpload';
describe('accepted upload persistence', () => {
  it('resumes IDs after refresh independent of rollout flag and separates owners', async () => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => values.get(k), setItem: (k: string, v: string) => values.set(k, v) });
    const owner = ref('owner');
    const scope = effectScope();
    const first = scope.run(() => useAcceptedUpload('facecam', () => owner.value))!;
    expect(first.track({ success: true })).toBe(false);
    const accepted = { upload_id: 'u', assets: [{ asset_type: 'FACECAM' as const, asset_id: 'f' }] };
    expect(first.track({ success: true, data: accepted })).toBe(true);
    scope.stop();
    const resumedScope = effectScope();
    const resumed = resumedScope.run(() => useAcceptedUpload('facecam', () => owner.value))!;
    expect(resumed.accepted.value).toEqual(accepted);
    owner.value = 'another-owner';
    await nextTick();
    expect(resumed.accepted.value).toBeNull();
    resumedScope.stop();
    vi.unstubAllGlobals();
  });
});
