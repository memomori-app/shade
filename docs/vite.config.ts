import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { shade } from '../src/markdown/vite.ts'
import { docsPlugins } from './plugins.ts'

export default defineConfig({
  root: import.meta.dirname,
  plugins: [...docsPlugins, tailwindcss(), shade()],
  resolve: {
    alias: {
      '@memomori-app/shade': fileURLToPath(new URL('../src', import.meta.url)),
    },
  },
  build: {
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      onwarn: (warning, warn) => {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning)
      },
    },
  },
  server: { port: 6008 },
})
