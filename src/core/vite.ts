import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import type { Plugin } from 'vite'

// The emoji picker appends paths to a base URL, so its files need fixed paths,
// not Rollup's hashed ones. Copying them out of the installed package keeps them
// at the pinned version and on the app's own origin.
const resolvePackage = createRequire(import.meta.url).resolve

export function packageFiles(
  route: string,
  root: string,
  files: string[],
): Plugin {
  const known = new Set(files)

  return {
    name: `package-assets-${route}`,
    configureServer(server) {
      server.middlewares.use(
        `${server.config.base}${route}`,
        (req, res, next) => {
          const path = decodeURIComponent((req.url ?? '').split('?')[0]).slice(
            1,
          )
          // Membership in the enumerated list is also what keeps a crafted path
          // from reaching outside the package.
          if (!known.has(path)) return next()
          res.setHeader('content-type', 'application/octet-stream')
          res.end(readFileSync(join(root, path)))
        },
      )
    },
    generateBundle() {
      if (this.environment.name !== 'client') return
      for (const file of files) {
        this.emitFile({
          type: 'asset',
          fileName: `${route}/${file}`,
          source: readFileSync(join(root, file)),
        })
      }
    },
  }
}

export function emojiAssets(): Plugin {
  const root = dirname(resolvePackage('emojibase-data/package.json'))
  return packageFiles('emojibase', root, ['en/data.json', 'en/messages.json'])
}
