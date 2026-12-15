import viteReact from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Separate from the app config: Storybook has no server, so it must not load TanStack Start, Nitro,
// or the root `.env` secrets.
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('../src', import.meta.url)),
    },
  },
  plugins: [viteReact()],
});
