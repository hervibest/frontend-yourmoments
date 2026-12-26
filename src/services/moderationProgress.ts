import type { ModerationAsset } from '../types/apiContracts';
export function isAssetTerminal(asset: ModerationAsset): boolean {
  return ['REJECTED', 'INCONCLUSIVE', 'FAILED'].includes(asset.moderation_status) ||
    (asset.moderation_status === 'APPROVED' && ['COMPLETED', 'FAILED'].includes(asset.ai_status));
}
export function moderationMessage(asset: ModerationAsset): string {
  if (asset.moderation_status === 'REJECTED') return 'Image could not be accepted. Upload a different image.';
  if (asset.moderation_status === 'INCONCLUSIVE') return 'Unable to confirm this image. It remains private. Upload a different image.';
  if (asset.moderation_status === 'FAILED' || asset.ai_status === 'FAILED') return 'Processing failed. You may try a new upload.';
  if (asset.moderation_status === 'APPROVED') return asset.ai_status === 'COMPLETED' ? 'Ready' : 'Approved — processing photo';
  return 'Checking image — it remains private';
}
export function startModerationPolling(fetch: () => Promise<boolean>, update: (state: string) => void, visible: () => boolean): () => void {
  const started = Date.now();
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  let known = false;
  const finish = (state: string) => {
    stopped = true;
    clearTimeout(timer);
    clearTimeout(deadline);
    update(state);
  };
  const deadline = setTimeout(() => finish('paused'), 300000);
  const tick = async () => {
    if (stopped) return;
    const elapsed = Date.now() - started;
    if (elapsed >= 300000) { finish('paused'); return; }
    if (visible()) {
      try {
        const done = await fetch();
        if (stopped) return;
        known = true;
        if (done) { finish('complete'); return; }
        update('pending');
      } catch (error) {
        if (stopped) return;
        const status = (error as { status?: number }).status;
        const state = status === 404 ? (known ? 'unavailable' : 'preparing') : 'error';
        if (status === 401 || status === 403 || (status === 404 && known)) { finish(state); return; }
        update(state);
      }
    }
    timer = setTimeout(tick, Date.now() - started < 60000 ? 2000 : 10000);
  };
  void tick();
  return () => { stopped = true; clearTimeout(timer); clearTimeout(deadline); };
}
