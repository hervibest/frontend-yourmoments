<template>
  <section class="upload-progress" aria-label="Upload processing status" aria-live="polite">
    <h2>Upload processing</h2>
    <p v-if="upload.partial" role="alert">Only {{ upload.assets.length }} images were accepted. {{ upload.failed_count }} images were not accepted. The accepted images will continue processing; upload only the missing images again.</p>
    <p v-if="phase === 'preparing'">Preparing upload. Your files were accepted and are waiting for processing.</p>
    <p v-if="phase === 'paused'">Status checks paused after five minutes. Your files will continue processing.</p>
    <p v-if="phase === 'error'">Unable to check status. Your files have not been resubmitted.</p>
    <p v-if="phase === 'unavailable'">Upload status is unavailable.</p>
    <p v-if="counts">{{ counts.total }} images: {{ counts.pending }} checking, {{ counts.approved }} approved,
      {{ counts.rejected }} rejected, {{ counts.inconclusive }} inconclusive, {{ counts.failed }} failed;
      {{ counts.ai_completed }} processed, {{ counts.ai_failed }} processing failures.</p>
    <ul>
      <li v-for="asset in upload.assets" :key="asset.asset_id">
        {{ asset.asset_type === 'FACECAM' ? 'Facecam' : 'Photo' }} {{ asset.asset_id }}:
        {{ statuses[asset.asset_id] ? moderationMessage(statuses[asset.asset_id]) : 'Preparing upload' }}
      </li>
    </ul>
    <BaseButton type="button" variant="secondary" @click="check">Check status again</BaseButton>
  </section>
</template>
<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';
import BaseButton from './BaseButton.vue';
import { apiService } from '../services/api';
import { isAssetTerminal, moderationMessage, startModerationPolling } from '../services/moderationProgress';
import type { AcceptedUpload, ModerationAsset, ModerationBatch } from '../types/apiContracts';
const props = defineProps<{ upload: AcceptedUpload }>();
const emit = defineEmits<{ (event: 'ready'): void }>();
const phase = ref('preparing');
const statuses = ref<Record<string, ModerationAsset>>({});
const counts = ref<ModerationBatch['counts'] | null>(null);
let stop = () => {};
let generation = 0;
function check() {
  stop();
  const current = ++generation;
  phase.value = 'preparing';
  stop = startModerationPolling(async () => {
    const assets: ModerationAsset[] = [];
    let batchCounts: ModerationBatch['counts'] | null = null;
    if (props.upload.bulk_photo_id) {
      let page = 1;
      while (true) {
        const response = await apiService.photo.getModerationBatch(props.upload.bulk_photo_id, page++);
        if (!response.success || !response.data) throw new Error('Missing status');
        const data = response.data;
        batchCounts = data.counts;
        assets.push(...data.assets);
        if (assets.length >= data.counts.total || !data.assets.length) break;
      }
    } else {
      for (const asset of props.upload.assets) {
        const response = await apiService.photo.getModerationAsset(asset.asset_type, asset.asset_id);
        if (!response.success || !response.data) throw new Error('Missing status');
        assets.push(response.data);
      }
    }
    if (current !== generation) return false;
    counts.value = batchCounts;
    statuses.value = Object.fromEntries(assets.map(asset => [asset.asset_id, asset]));
    return props.upload.assets.every(asset => statuses.value[asset.asset_id] && isAssetTerminal(statuses.value[asset.asset_id])) &&
      (!batchCounts || assets.length >= batchCounts.total);
  }, state => {
    phase.value = state;
    if (state === 'paused') generation++;
    if (state === 'complete' && props.upload.assets.every(asset => {
      const status = statuses.value[asset.asset_id];
      return status?.moderation_status === 'APPROVED' && status.ai_status === 'COMPLETED';
    })) emit('ready');
  }, () => document.visibilityState !== 'hidden');
}
watch(() => props.upload, () => { statuses.value = {}; counts.value = null; check(); }, { immediate: true });
onBeforeUnmount(() => { generation++; stop(); });
</script>
<style scoped>
.upload-progress { background: white; color: #1f2937; padding: 1.5rem; margin-bottom: 1.5rem; border-radius: 8px; }
li { overflow-wrap: anywhere; margin: .5rem 0; }
</style>
