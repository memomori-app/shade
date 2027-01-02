import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const modules = 'scripts/consumer/node_modules'
const target = join(modules, '@memomori-app/shade')

rmSync(modules, { recursive: true, force: true })
mkdirSync(target, { recursive: true })
execFileSync('pnpm', ['pack', '--pack-destination', modules], {
  stdio: 'ignore',
})
const archive = readdirSync(modules).find((name) => name.endsWith('.tgz'))
const file = join(modules, archive)
execFileSync('tar', ['-xzf', file, '-C', target, '--strip-components=1'])
