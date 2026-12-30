import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { build, transformWithEsbuild } from 'vite'

const root = fileURLToPath(new URL('../src/editor-page', import.meta.url))
const out = fileURLToPath(new URL('../dist/editor-page', import.meta.url))

// Formatting is off in the page, and Prettier would double its size.
const withoutPrettier = {
  name: 'without-prettier',
  enforce: 'pre',
  resolveId: (id) => (/^prettier(\/|$)/.test(id) ? '\0no-prettier' : null),
  load: (id) => (id === '\0no-prettier' ? 'export {}' : null),
}

const { output } = await build({
  configFile: false,
  root,
  logLevel: 'error',
  plugins: [withoutPrettier, tailwindcss()],
  resolve: {
    alias: {
      '@memomori-app/shade': fileURLToPath(new URL('../src', import.meta.url)),
    },
  },
  build: {
    write: false,
    target: ['chrome111', 'safari16.4'],
    assetsInlineLimit: Infinity,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: Infinity,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})

const only = (test) => {
  const found = output.filter(({ fileName }) => test.test(fileName))
  if (found.length !== 1)
    throw new Error(`Expected one ${test}, found ${found.length}`)
  return found[0]
}

const { code } = await transformWithEsbuild(only(/\.js$/).code, 'page.js', {
  charset: 'ascii',
  minify: true,
  target: 'es2022',
  sourcemap: false,
})
// esbuild leaves regular expressions as they are, and they take the same escapes.
const script = code
  .replaceAll('</script', '<\\/script')
  .replaceAll(
    /[^\0-\x7f]/g,
    (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, '0')}`,
  )
// KaTeX lists each font as woff2, woff and ttf. Every web view reads the first.
const styles = String(only(/\.css$/).source)
  .replaceAll(
    /,url\((?!data:font\/woff2)data:font\/[^)]*\)\s*format\([^)]*\)/g,
    '',
  )
  .replaceAll('</style', '<\\/style')
  .replaceAll(
    /[^\0-\x7f]/gu,
    (char) => `\\${char.codePointAt(0).toString(16)} `,
  )
const hash = createHash('sha256').update(script).digest('base64')

const policy = [
  "default-src 'none'",
  `script-src 'sha256-${hash}'`,
  "style-src 'unsafe-inline'",
  'img-src https: data: blob:',
  'media-src https: data: blob:',
  'font-src data:',
  'frame-src https:',
].join('; ')

const page = String(only(/\.html$/).source)
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, '')
  .replace(
    '<meta charset="utf-8" />',
    (charset) =>
      `${charset}<meta http-equiv="Content-Security-Policy" content="${policy}" />`,
  )
  .replace('</head>', () => `<style>${styles}</style></head>`)
  .replace('</body>', () => `<script type="module">${script}</script></body>`)

// Hermes stores a string with any other character at two bytes each.
if (/[^\0-\x7f]/.test(page)) throw new Error('The page is not plain ASCII')

writeFileSync(
  `${out}/html.js`,
  `export const editorHtml = ${JSON.stringify(page)}\n`,
)
