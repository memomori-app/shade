import type { syntaxTree } from '@codemirror/language'

type Tree = ReturnType<typeof syntaxTree>

export function isInsideNodes(
  tree: Tree,
  pos: number,
  names: ReadonlySet<string>,
): boolean {
  const inner = tree.resolveInner(pos, 1)
  for (let node: typeof inner | null = inner; node; node = node.parent)
    if (names.has(node.name)) return true
  return false
}
