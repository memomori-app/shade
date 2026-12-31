import { fileURLToPath } from 'node:url'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { shade } from '../src/markdown/vite.ts'
import { docsPlugins } from './plugins.ts'

export default defineConfig({
  root: import.meta.dirname,
  plugins: [
    ...docsPlugins,
    tailwindcss(),
    shade(),
    tanstackStart({
      srcDirectory: '.',
      pages: [{ path: '/' }, { path: '/404' }],
      prerender: {
        enabled: true,
        autoSubfolderIndex: false,
        crawlLinks: true,
        headers: { 'user-agent': 'Googlebot' },
      },
    }),
    viteReact(),
  ],
  resolve: {
    alias: {
      '@memomori-app/shade': fileURLToPath(new URL('../src', import.meta.url)),
    },
  },
  build: {
    cssTarget: ['chrome123', 'safari17.5', 'firefox120'],
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      onwarn: (warning, warn) => {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning)
      },
    },
  },
  server: { port: 6008 },
})
