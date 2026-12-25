import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { shade } from '@memomori-app/shade/markdown/vite'

export default defineConfig({
  root: import.meta.dirname,
  logLevel: 'error',
  plugins: [tailwindcss(), shade()],
  build: { write: false, minify: false, chunkSizeWarningLimit: 5000 },
})
