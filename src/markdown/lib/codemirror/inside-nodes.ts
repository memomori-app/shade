import { syntaxTree } from '@codemirror/language'
import type { EditorState } from '@codemirror/state'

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

export function codeBlockAt(
  state: EditorState,
  pos: number,
  side: 1 | -1 = -1,
): Node | null {
  for (const node of enclosingNodes(syntaxTree(state), pos, side))
    if (node.name === 'FencedCode') return node
  return null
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
