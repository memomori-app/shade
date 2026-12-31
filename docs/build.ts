import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = import.meta.dirname
const out = join(root, 'dist')
const server = join(root, 'dist-server')
const configFile = join(root, 'vite.config.ts')

await build({ configFile, build: { outDir: out, emptyOutDir: true } })
await build({
  configFile,
  logLevel: 'warn',
  build: { ssr: 'server.tsx', outDir: server, emptyOutDir: true },
})

const { paths, render } = (await import(
  pathToFileURL(join(server, 'server.js')).href
)) as typeof import('./server.tsx')

const template = readFileSync(join(out, 'index.html'), 'utf8')
const escape = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')

for (const path of [...paths, '/404']) {
  const page = await render(path)
  const head = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}" />`,
    `<meta property="og:title" content="${escape(page.title)}" />`,
  ].join('\n    ')
  const file = join(out, `${path === '/' ? '/index' : path}.html`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(
    file,
    template
      .replace('<!--head-->', () => head)
      .replace('<!--app-->', () => page.html),
  )
}

rmSync(server, { recursive: true })
console.log(`Wrote ${paths.length} pages to docs/dist`)
