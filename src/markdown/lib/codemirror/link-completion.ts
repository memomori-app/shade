import {
  startCompletion,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete'
import { syntaxTree } from '@codemirror/language'
import type { Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { isInsideNodes } from '@memomori-app/shade/markdown/lib/codemirror/inside-nodes'
import { literalAt } from '@memomori-app/shade/markdown/lib/codemirror/live-view/written-block'
import {
  noteCompletion,
  type CompletionRow,
} from '@memomori-app/shade/markdown/lib/codemirror/note-completion'

const INLINE_CODE = new Set(['InlineCode'])

export type LinkOption = CompletionRow

export type LinkTrigger = { kind: 'embed' | 'link' | 'image'; query: string }

export type LinkOptions = (
  trigger: LinkTrigger,
) => LinkOption[] | Promise<LinkOption[]>

function detectTrigger(
  lineText: string,
  col: number,
): (LinkTrigger & { from: number }) | null {
  const before = lineText.slice(0, col)

  const embedMatch = before.match(/!\[\[([^\]]*)$/)
  if (embedMatch) {
    return { kind: 'embed', from: embedMatch.index! + 3, query: embedMatch[1]! }
  }

  const imageMatch = before.match(/!\[([^\][]*)$/)
  if (imageMatch) {
    return { kind: 'image', from: imageMatch.index! + 2, query: imageMatch[1]! }
  }

  const linkMatch = before.match(/(?<!!)\[\[([^\]]*)$/)
  if (linkMatch) {
    return { kind: 'link', from: linkMatch.index! + 2, query: linkMatch[1]! }
  }

  return null
}

const isInCode = ({ state, pos }: CompletionContext) =>
  isInsideNodes(syntaxTree(state), pos, INLINE_CODE) ||
  literalAt(state, pos) !== undefined

function linkCompletionSource(options: LinkOptions) {
  return async (
    context: CompletionContext,
  ): Promise<CompletionResult | null> => {
    const line = context.state.doc.lineAt(context.pos)
    const trigger = detectTrigger(line.text, context.pos - line.from)
    if (!trigger || isInCode(context)) return null

    const { from, ...typed } = trigger
    const closing = typed.kind === 'image' ? ']' : ']]'
    const after = context.state.sliceDoc(context.pos, context.pos + 2)
    return {
      from: line.from + from,
      to: after.startsWith(closing)
        ? context.pos + closing.length
        : context.pos,
      options: await options(typed),
      filter: false,
    }
  }
}

function bracketTrigger(): Extension {
  return EditorView.updateListener.of((update) => {
    if (!update.docChanged) return
    const { head } = update.state.selection.main
    const before = update.state.sliceDoc(Math.max(0, head - 3), head)
    if (before.endsWith('[[') || before.endsWith('![')) {
      startCompletion(update.view)
    }
  })
}

export function linkCompletion(options: LinkOptions): Extension {
  return [noteCompletion.of(linkCompletionSource(options)), bracketTrigger()]
}
