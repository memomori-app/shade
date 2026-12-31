import {
  cpSync,
  existsSync,
  globSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, relative } from 'node:path'

for (const file of globSync('src/**/*.css'))
  cpSync(file, file.replace('src', 'dist'))

// The source imports itself by package name. Point each import at its file, or the build would
// depend on a bundler that can resolve a package from inside itself.
for (const file of globSync('dist/**/*.{js,d.ts,css}')) {
  const code = readFileSync(file, 'utf8')
  const next = code
    .replaceAll(/(['"])@memomori-app\/shade\/([^'"]+)\1/g, (_, quote, path) => {
      const found = [path, `${path}.js`].find(
        (candidate) =>
          /\.\w+$/.test(candidate) && existsSync(join('dist', candidate)),
      )
      if (!found) throw new Error(`${file}: cannot find ${path}`)
      const target = relative(dirname(file), join('dist', found))
      return quote + (target.startsWith('.') ? target : `./${target}`) + quote
    })
    .replaceAll('.worker.ts', '.worker.js')
  if (next !== code) writeFileSync(file, next)
}
