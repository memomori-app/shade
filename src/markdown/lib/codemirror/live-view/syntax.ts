import { createSyntax } from '@memomori-app/charon/parser'

let syntax: ReturnType<typeof createSyntax> | undefined

export function sharedSyntax() {
  return (syntax ??= createSyntax())
}
