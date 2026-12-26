import { afterEach, expect, it, vi } from 'vitest';
import { createRenderer, nextTick } from 'vue';
import UploadProgress from '../../components/UploadProgress.vue';
const { getAsset } = vi.hoisted(() => ({ getAsset: vi.fn() }));
vi.mock('../api', () => ({ apiService: { photo: { getModerationAsset: getAsset } } }));
const renderer = createRenderer<any, any>({
  createElement: () => ({ children: [], text: '' }), createText: (text: string) => ({ text }),
  createComment: () => ({ text: '' }), setText: (node: any, text: string) => { node.text = text; },
  setElementText: (node: any, text: string) => { node.text = text; }, patchProp: () => {},
  insert: (child: any, parent: any) => { parent.children ||= []; parent.children.push(child); child.parent = parent; },
  remove: (child: any) => { if (child.parent) child.parent.children = child.parent.children.filter((x: any) => x !== child); },
  parentNode: (node: any) => node.parent, nextSibling: () => null,
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
it('keeps accepted facecam private until approved AI completion and cancels when unmounted', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('document', { visibilityState: 'visible' });
  let status = { asset_type: 'FACECAM', asset_id: 'f', moderation_status: 'PENDING', ai_status: 'NOT_STARTED' };
  getAsset.mockImplementation(async () => ({ success: true, data: status }));
  let ready = 0;
  const app = renderer.createApp(UploadProgress, { upload: { upload_id: 'u', assets: [{ asset_type: 'FACECAM', asset_id: 'f' }] }, onReady: () => { ready++; } });
  app.mount({ children: [] });
  await vi.advanceTimersByTimeAsync(0);
  expect(ready).toBe(0);
  status = { ...status, moderation_status: 'APPROVED', ai_status: 'PENDING' };
  await vi.advanceTimersByTimeAsync(2000);
  expect(ready).toBe(0);
  status = { ...status, ai_status: 'COMPLETED' };
  await vi.advanceTimersByTimeAsync(2000);
  await nextTick();
  expect(ready).toBe(1);
  app.unmount();
  await vi.advanceTimersByTimeAsync(10000);
  expect(ready).toBe(1);
});
it('does not announce a mixed batch as ready', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('document', { visibilityState: 'visible' });
  getAsset.mockImplementation(async (_type: string, id: string) => ({ success: true, data: { asset_type: 'PHOTO', asset_id: id, moderation_status: id === 'a' ? 'APPROVED' : 'INCONCLUSIVE', ai_status: 'COMPLETED' } }));
  let ready = 0;
  const app = renderer.createApp(UploadProgress, { upload: { upload_id: 'u', assets: [{ asset_type: 'PHOTO', asset_id: 'a' }, { asset_type: 'PHOTO', asset_id: 'b' }] }, onReady: () => { ready++; } });
  app.mount({ children: [] });
  await vi.advanceTimersByTimeAsync(0);
  expect(ready).toBe(0);
  app.unmount();
});
it('keeps accepted IDs visible and explains a partial upload without resubmitting', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('document', { visibilityState: 'hidden' });
  const container: any = { children: [] };
  const app = renderer.createApp(UploadProgress, { upload: { upload_id: 'u', assets: [{ asset_type: 'PHOTO', asset_id: 'accepted' }], partial: true, failed_count: 2 } });
  app.mount(container);
  const text = (node: any): string => (node.text || '') + (node.children || []).map(text).join(' ');
  expect(text(container)).toContain('images were not accepted');
  expect(text(container)).toContain('accepted');
  app.unmount();
});
