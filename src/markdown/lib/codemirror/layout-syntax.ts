import { tags } from '@lezer/highlight'
import type { BlockContext, Line, MarkdownConfig } from '@lezer/markdown'
import {
  containerLine,
  containerNamed,
  defaultContainers,
  type Containers,
} from '@memomori-app/charon/containers'

const NAME_RE = /^:{3,}[ \t]*([a-z][\w-]*)?/i
const COLON = 58
function layoutStart(containers: Containers | undefined) {
  const names = Object.keys({ ...defaultContainers, ...containers })
  const known = new Set(
    names.flatMap((name) => {
      const container = containerNamed(name, containers)
      return container ? [name, container.part?.name] : []
    }),
  )
  return (line: Line) => {
    if (line.next !== COLON) return false
    const written = containerLine(line.text.slice(line.pos), containers)
    return (
      written !== null && (written.kind === 'close' || known.has(written.name))
    )
  }
}

export function layoutSyntax(containers?: Containers): MarkdownConfig {
  const starts = layoutStart(containers)
  return {
    defineNodes: [
      { name: 'LayoutLine', block: true },
      { name: 'LayoutMark', style: tags.processingInstruction },
      { name: 'LayoutName', style: tags.typeName },
      { name: 'LayoutOptions', style: tags.attributeName },
    ],
    parseBlock: [
      {
        name: 'LayoutLine',
        before: 'HorizontalRule',
        parse(cx: BlockContext, line: Line) {
          if (!starts(line)) return false
          const from = cx.lineStart + line.pos
          const text = line.text.slice(line.pos).trimEnd()
          const [opening = '', name = ''] = NAME_RE.exec(text) ?? []
          const named = from + opening.length
          const to = from + text.length
          const marks = /^:+/.exec(text)![0].length
          const children = [cx.elt('LayoutMark', from, from + marks)]
          if (name)
            children.push(cx.elt('LayoutName', named - name.length, named))
          if (named < to && name) {
            const gap = text.slice(opening.length).search(/\S/)
            children.push(cx.elt('LayoutOptions', named + gap, to))
          }
          cx.addElement(cx.elt('LayoutLine', from, to, children))
          cx.nextLine()
          return true
        },
        endLeaf: (_cx: BlockContext, line: Line) => starts(line),
      },
    ],
  }
}
