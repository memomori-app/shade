import { syntaxTree } from '@codemirror/language'
import { Prec, type EditorState, type Range } from '@codemirror/state'
import {
  Decoration,
  EditorView,
  ViewPlugin,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view'
import { isEscaped } from '@memomori-app/charon/source-scan'
import { WIKILINK_RE } from '@memomori-app/charon/syntax'
import {
  isOpaque,
  LINK_ATTR,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import {
  linkOpener,
  type OpenLink,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { readFrontmatter } from '@memomori-app/shade/markdown/lib/codemirror/live-view/properties'
import { unescapePipes } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

type SyntaxNode = ReturnType<ReturnType<typeof syntaxTree>['resolveInner']>

const SOURCE_LINK_CLASS = 'cm-source-link'

function readDefinitions(state: EditorState): ReadonlyMap<string, string> {
  const definitions = new Map<string, string>()
  syntaxTree(state).iterate({
    enter({ name, from, to }) {
      if (name !== 'LinkReference') return name !== 'Paragraph'
      const text = state.sliceDoc(from, to)
      const end = text.indexOf(']:')
      const label = text.slice(1, end).toLowerCase()
      if (end > 0 && !definitions.has(label)) definitions.set(label, text)
      return false
    },
  })
  return definitions
}

function referenceDefinition(
  state: EditorState,
  node: SyntaxNode,
  definitions: ReadonlyMap<string, string>,
): string {
  const [open, close] = node.getChildren('LinkMark')
  const named = node.getChild('LinkLabel')
  const written = named && state.sliceDoc(named.from + 1, named.to - 1)
  const label =
    written || (open && close ? state.sliceDoc(open.to, close.from) : '')
  const definition = definitions.get(label.toLowerCase())
  return definition ? `\n\n${definition}` : ''
}

function linksIn(view: EditorView): DecorationSet {
  const { state } = view
  if (!state.readOnly) return Decoration.none
  const tree = syntaxTree(state)
  const found: Range<Decoration>[] = []
  let definitions: ReadonlyMap<string, string> | undefined
  const add = (from: number, to: number, source: string) =>
    found.push(
      Decoration.mark({
        class: SOURCE_LINK_CLASS,
        attributes: { [LINK_ATTR]: source },
      }).range(from, to),
    )

  for (const { from, to } of view.visibleRanges) {
    tree.iterate({
      from,
      to,
      enter({ name, node }) {
        switch (name) {
          case 'Frontmatter':
            if (node.from !== 0) return false
            for (const part of readFrontmatter(state.sliceDoc(0, node.to))
              .parts)
              if (part.kind === 'value' && part.value.kind === 'link')
                add(part.from, part.to, part.value.href)
            return false
          case 'Image':
            return false
          case 'Link': {
            const source = state.sliceDoc(node.from, node.to)
            if (node.getChild('URL')) add(node.from, node.to, source)
            else {
              definitions ??= readDefinitions(state)
              const definition = referenceDefinition(state, node, definitions)
              if (definition) add(node.from, node.to, source + definition)
            }
            return false
          }
          case 'URL':
            add(node.from, node.to, state.sliceDoc(node.from, node.to))
        }
        return true
      },
    })

    for (let pos = from; pos <= to; ) {
      const line = state.doc.lineAt(pos)
      for (const match of line.text.matchAll(WIKILINK_RE)) {
        const start = line.from + match.index
        if (!isEscaped(line.text, match.index) && !isOpaque(tree, start))
          add(start, start + match[0].length, unescapePipes(match[0]))
      }
      pos = line.to + 1
    }
  }
  return Decoration.set(found, true)
}

export function sourceLinks(openLink: OpenLink) {
  return [
    Prec.highest(linkOpener(openLink)),
    ViewPlugin.fromClass(
      class {
        links: DecorationSet

        constructor(view: EditorView) {
          this.links = linksIn(view)
        }

        update({ docChanged, viewportChanged, startState, view }: ViewUpdate) {
          if (
            docChanged ||
            viewportChanged ||
            startState.readOnly !== view.state.readOnly ||
            syntaxTree(startState) !== syntaxTree(view.state)
          )
            this.links = linksIn(view)
        }
      },
      { decorations: ({ links }) => links },
    ),
    EditorView.baseTheme({
      [`.${SOURCE_LINK_CLASS}`]: { cursor: 'pointer' },
    }),
  ]
}
