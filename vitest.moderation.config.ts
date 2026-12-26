import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
export default defineConfig({ plugins: [vue()], test: { testTransformMode: { web: ['**/uploadProgressComponent.test.ts'] }, environment: 'node', include: ['src/services/__tests__/*.test.ts'] } });
