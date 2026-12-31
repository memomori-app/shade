import type { Containers } from '@memomori-app/charon/containers'
import { createSyntax } from '@memomori-app/charon/parser'

const DEFAULTS: Containers = {}
const syntaxes = new WeakMap<Containers, ReturnType<typeof createSyntax>>()

export function sharedSyntax(containers = DEFAULTS) {
  const known = syntaxes.get(containers)
  if (known) return known
  const syntax = createSyntax({ containers })
  syntaxes.set(containers, syntax)
  return syntax
}
