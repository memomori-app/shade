import type { syntaxTree } from '@codemirror/language'

type Tree = ReturnType<typeof syntaxTree>
type Node = ReturnType<Tree['resolveInner']>

export function* enclosingNodes(
  tree: Tree,
  pos: number,
  side: 1 | -1,
): Generator<Node> {
  const inner = tree.resolveInner(pos, side)
  for (let node: Node | null = inner; node; node = node.parent) yield node
}

export function isInsideNodes(
  tree: Tree,
  pos: number,
  names: ReadonlySet<string>,
): boolean {
  for (const node of enclosingNodes(tree, pos, 1))
    if (names.has(node.name)) return true
  return false
}
