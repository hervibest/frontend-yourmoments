import { afterEach, describe, expect, it, vi } from 'vitest';
import axios, { type InternalAxiosRequestConfig } from 'axios';
const originalAdapter = axios.defaults.adapter;
afterEach(() => { axios.defaults.adapter = originalAdapter; vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
describe('upload rollout and authorized originals', () => {
  it.each([undefined, 'v1', 'v2'])('sends the opt-in header only for %s while preserving upload fields', async version => {
    vi.resetModules();
    vi.stubEnv('VITE_UPLOAD_PIPELINE_VERSION', version);
    vi.stubGlobal('localStorage', { getItem: () => 'token' });
    const requests: InternalAxiosRequestConfig[] = [];
    axios.defaults.adapter = async config => {
      requests.push(config);
      return { data: { success: true }, status: 200, statusText: 'OK', headers: {}, config };
    };
    const { apiService } = await import('../api');
    const photo = new Blob(['photo'], { type: 'image/jpeg' }) as File;
    await apiService.upload.uploadSinglePhoto({ photo, price: 100, latitude: 1, longitude: 2, description: 'sports' });
    await apiService.upload.uploadBulkPhoto({ photos: [photo], price: 100, latitude: 1, longitude: 2, description: 'sports' });
    await apiService.upload.uploadFacecam({ facecam: photo, userId: 'owner' });
    expect(requests.map(r => r.headers.get('X-Upload-Pipeline-Version'))).toEqual(version === 'v2' ? ['v2', 'v2', 'v2'] : [undefined, undefined, undefined]);
    expect((requests[0].data as FormData).get('description')).toBe('sports');
    expect((requests[1].data as FormData).getAll('photo')).toHaveLength(1);
    expect((requests[2].data as FormData).get('userId')).toBe('owner');
    expect(requests.map(r => r.headers.get('Authorization'))).toEqual(['Bearer token', 'Bearer token', 'Bearer token']);
  });
  it('retrieves originals only through the authenticated photo blob endpoint', async () => {
    vi.resetModules();
    vi.stubGlobal('localStorage', { getItem: () => 'owner-token' });
    let request!: InternalAxiosRequestConfig;
    const blob = new Blob(['original']);
    axios.defaults.adapter = async config => { request = config; return { data: blob, status: 200, statusText: 'OK', headers: {}, config }; };
    const { apiService } = await import('../api');
    expect(await apiService.photo.getPrivateFile('photo/original.jpg')).toBe(blob);
    expect(request.url).toBe('/api/photo/');
    expect(request.params).toEqual({ fileKey: 'photo/original.jpg' });
    expect(request.responseType).toBe('blob');
    expect(request.headers.get('Authorization')).toBe('Bearer owner-token');
  });
});
