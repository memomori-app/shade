import { syntaxTree } from '@codemirror/language'
import type { ChangeSpec, EditorState, Extension } from '@codemirror/state'
import { EditorView, ViewPlugin } from '@codemirror/view'
import { carriesFiles, elementOf } from '@memomori-app/shade/core/lib/file-drag'

type SyntaxNode = ReturnType<typeof syntaxTree>['topNode']

const WRAPPERS = new Set(['Body', 'Document'])

function blockStarts(view: EditorView): number[] {
  const { from, to } = view.viewport
  const starts: number[] = []

  function collect(parent: SyntaxNode) {
    for (let node = parent.firstChild; node; node = node.nextSibling) {
      if (node.to < from) continue
      if (node.from > to) break
      if (WRAPPERS.has(node.name)) collect(node)
      else if (node.name !== 'Frontmatter')
        starts.push(view.state.doc.lineAt(node.from).from)
    }
  }

  collect(syntaxTree(view.state).topNode)
  if (to >= view.state.doc.length) starts.push(view.state.doc.length)
  return starts
}

function edgeOf(view: EditorView, pos: number): number {
  const block = view.lineBlockAt(pos)
  const end = pos === view.state.doc.length && pos > block.from
  return view.documentTop + (end ? block.bottom : block.top)
}

export function fileDropPosition(view: EditorView, clientY: number): number {
  let nearest = view.state.doc.length
  let distance = Number.POSITIVE_INFINITY
  for (const pos of blockStarts(view)) {
    const away = Math.abs(edgeOf(view, pos) - clientY)
    if (away < distance) {
      nearest = pos
      distance = away
    }
  }
  return nearest
}

export function blockInsertion(
  { doc }: EditorState,
  pos: number,
  text: string,
): ChangeSpec {
  const before = doc.sliceString(Math.max(0, pos - 2), pos)
  const after = doc.sliceString(pos, pos + 2)
  const lead =
    pos === 0 || before === '\n\n' ? '' : before.endsWith('\n') ? '\n' : '\n\n'
  const trail =
    after === '' || after === '\n\n'
      ? ''
      : after.startsWith('\n')
        ? '\n'
        : '\n\n'
  return { from: pos, insert: `${lead}${text}${trail}` }
}

export type DropFiles = (
  view: EditorView,
  files: File[],
  position: number,
) => void

export function fileDropLine(onDrop: DropFiles): Extension {
  return [
    ViewPlugin.define((view) => {
      const line = document.createElement('div')
      line.className = 'cm-file-drop-line'
      line.setAttribute('aria-hidden', 'true')
      line.hidden = true
      view.scrollDOM.append(line)

      let ownDrag = false
      const start = () => {
        ownDrag = true
      }
      const end = () => {
        ownDrag = false
      }

      function takes(event: DragEvent): boolean {
        const pane = view.dom.closest('[data-drop-notice]') ?? view.dom
        return (
          !ownDrag &&
          !view.state.readOnly &&
          carriesFiles(event) &&
          pane.contains(elementOf(event.target))
        )
      }

      function show(clientY: number) {
        const scroller = view.scrollDOM.getBoundingClientRect()
        const content = view.contentDOM.getBoundingClientRect()
        const padding = Number.parseFloat(
          getComputedStyle(view.contentDOM).paddingLeft,
        )
        const y = edgeOf(view, fileDropPosition(view, clientY))
        line.hidden = false
        line.style.top = `${y - scroller.top + view.scrollDOM.scrollTop}px`
        line.style.left = `${content.left - scroller.left + view.scrollDOM.scrollLeft + padding}px`
        line.style.width = `${content.width - padding * 2}px`
      }

      function over(event: DragEvent) {
        if (!takes(event)) {
          line.hidden = true
          return
        }
        event.preventDefault()
        event.stopPropagation()
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
        show(event.clientY)
      }

      function leave(event: DragEvent) {
        if (event.relatedTarget === null) line.hidden = true
      }

      function drop(event: DragEvent) {
        line.hidden = true
        const files = Array.from(event.dataTransfer?.files ?? [])
        if (!takes(event) || files.length === 0) return
        event.preventDefault()
        event.stopPropagation()
        onDrop(view, files, fileDropPosition(view, event.clientY))
      }

      const page = view.dom.ownerDocument
      page.addEventListener('dragstart', start, true)
      page.addEventListener('dragend', end, true)
      page.addEventListener('dragover', over, true)
      page.addEventListener('dragleave', leave, true)
      page.addEventListener('drop', drop, true)

      return {
        destroy() {
          page.removeEventListener('dragstart', start, true)
          page.removeEventListener('dragend', end, true)
          page.removeEventListener('dragover', over, true)
          page.removeEventListener('dragleave', leave, true)
          page.removeEventListener('drop', drop, true)
          line.remove()
        },
      }
    }),
    EditorView.baseTheme({
      '.cm-file-drop-line': {
        position: 'absolute',
        height: '3px',
        marginTop: '-2px',
        borderRadius: '3px',
        backgroundColor: 'var(--theme-selected)',
        pointerEvents: 'none',
        zIndex: '2',
      },
      '.cm-file-drop-line[hidden]': { display: 'none' },
      '&:has(> .cm-scroller > .cm-content[aria-readonly=true]) .cm-dropCursor':
        { display: 'none' },
    }),
  ]
}
