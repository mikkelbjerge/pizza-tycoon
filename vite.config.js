import { defineConfig } from 'vite';
import { offlineBuild } from './scripts/offline.js';
export default defineConfig({ base: './', plugins:[offlineBuild()],build: { target: 'safari16', chunkSizeWarningLimit: 1600 } });
