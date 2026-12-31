import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { playwright } from '@vitest/browser-playwright'
import type { PluginOption } from 'vite'
import { defineConfig } from 'vitest/config'
import { docsPlugins } from './docs/plugins.ts'
import { shade } from './src/markdown/vite.ts'

export default defineConfig({
  plugins: [...(docsPlugins as PluginOption[]), tailwindcss(), shade()],
  // Finds every dependency up front: one found mid-run reloads the page.
  optimizeDeps: {
    entries: [
      'src/**/*.{ts,tsx}',
      'docs/**/*.{ts,tsx}',
      '!docs/{markdown,plugins,props,vite.config}.ts',
      '.storybook/preview.tsx',
    ],
    include: ['react/jsx-runtime'],
  },
  resolve: {
    alias: {
      '@memomori-app/shade': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['{src,docs}/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test-setup.ts'],
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      screenshotFailures: false,
      viewport: { width: 1280, height: 720 },
      instances: [{ browser: 'chromium' }],
    },
  },
})
