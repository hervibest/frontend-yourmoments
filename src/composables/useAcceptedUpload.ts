import { ref, watch } from 'vue';
import type { AcceptedUpload, UploadResponse } from '../types/apiContracts';

// Persist IDs only, scoped to the signed-in owner and upload page.
export function useAcceptedUpload(page: string, owner: () => string | undefined) {
  const accepted = ref<AcceptedUpload | null>(null);
  const key = () => owner() ? `upload-progress:${owner()}:${page}` : null;
  watch(owner, () => {
    accepted.value = null;
    try {
      const saved = key() && localStorage.getItem(key()!);
      const data = saved && JSON.parse(saved);
      if (data?.upload_id && Array.isArray(data.assets) && data.assets.length && data.assets.every((a: any) => a.asset_id && ['PHOTO', 'FACECAM'].includes(a.asset_type))) accepted.value = data;
    } catch { /* Storage may be unavailable; live progress still works. */ }
  }, { immediate: true });
  const track = (response: UploadResponse): boolean => {
    const data = response.success && response.data;
    if (!data?.upload_id || !Array.isArray(data.assets) || !data.assets.length) return false;
    accepted.value = data;
    try { if (key()) localStorage.setItem(key()!, JSON.stringify(data)); } catch { /* Live progress still works. */ }
    return true;
  };
  return { accepted, track };
}
