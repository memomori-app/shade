import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'
import { shade } from './src/markdown/vite.ts'

const extensions = [
  '.web.js',
  '.mjs',
  '.js',
  '.mts',
  '.ts',
  '.jsx',
  '.tsx',
  '.json',
]

export default defineConfig({
  plugins: [tailwindcss(), shade()],
  // Finds every dependency up front: one found mid-run reloads the page.
  optimizeDeps: {
    entries: ['src/**/*.{ts,tsx}', '.storybook/preview.tsx'],
    esbuildOptions: { resolveExtensions: extensions },
  },
  resolve: {
    extensions,
    alias: {
      'lucide-react-native': 'lucide-react',
      'react-native': 'react-native-web',
      '@memomori-app/shade': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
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
