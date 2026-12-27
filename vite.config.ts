import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        // Phaser in its own chunk: game-code updates don't force phones to
        // re-download the engine (service worker caches it separately).
        manualChunks: (id: string) => (id.includes('node_modules/phaser') ? 'phaser' : undefined),
      },
      input: {
        main: resolve(__dirname, 'index.html'),
        sprites: resolve(__dirname, 'sprites.html'),
        locations: resolve(__dirname, 'locations.html'),
      },
    },
  },
});
