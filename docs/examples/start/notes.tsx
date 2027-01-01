import { useRef, useState } from 'react'
import type { EditorView } from '@codemirror/view'
import { renderToHtml } from '@memomori-app/charon/parser'
import { Heading, List, Plus, Trash2 } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { ScrollRegion } from '@memomori-app/shade/core/components/atoms/scroll-region'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'

import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { selectionBar } from '@memomori-app/shade/markdown/lib/codemirror/selection-bar'
import { slashMenu } from '@memomori-app/shade/markdown/lib/codemirror/slash-menu'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'

const garden = `# Garden

Water in the **morning**, before the sun is high.

| Plant | Every  | Where          |
| :---- | -----: | -------------- |
| Fern  | 2 days | North window   |
| Basil | 1 day  | Kitchen        |

- [x] Repot the fern
- [ ] Buy a *bigger* watering can
`

const ferry = `# Ferry times

The last boat leaves at **21:40**.

> [!tip]
> Buy the ticket on the pier. It costs less.
`

const start = [
  { id: 1, text: garden },
  { id: 2, text: ferry },
]

const {
  bold,
  italic,
  highlight,
  link,
  heading1,
  heading2,
  bulletList,
  taskList,
} = editorTools

const extensions = [
  liveView({ draw: drawHtml(renderToHtml), openLink: () => {} }),
  selectionBar([bold, italic, highlight, link]),
  slashMenu([
    { label: 'Heading', Icon: Heading, items: [heading1, heading2] },
    { label: 'List', Icon: List, items: [bulletList, taskList] },
    { label: 'Insert', tools: [editorTools.table, editorTools.divider] },
  ]),
]

const titleOf = (text: string) => text.split('\n')[0]?.replace(/^#+ /, '')

export default function Notes() {
  const [notes, setNotes] = useState(start)
  const [openId, setOpenId] = useState(1)
  const viewRef = useRef<EditorView>(null)
  const open = notes.find((note) => note.id === openId)

  function keep() {
    const text = viewRef.current?.state.doc.toString()
    if (text === undefined) return notes
    return notes.map((note) => (note.id === openId ? { ...note, text } : note))
  }

  function show(id: number) {
    setNotes(keep())
    setOpenId(id)
  }

  function add() {
    const id = Date.now()
    setNotes([...keep(), { id, text: '# New note\n\n' }])
    setOpenId(id)
  }

  function remove() {
    const rest = notes.filter((note) => note.id !== openId)
    setNotes(rest)
    setOpenId(rest[0]?.id ?? 0)
  }

  return (
    <div className="grid h-full grid-cols-[9rem_minmax(0,1fr)] sm:grid-cols-[13rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-1 border-r border-line p-2">
        <div className="flex items-center pl-3">
          <span className="flex-1">
            <Text strong>Notes</Text>
          </span>
          <IconButton label="New note" size="sm" onClick={add}>
            <Plus />
          </IconButton>
          <IconButton
            label="Delete note"
            size="sm"
            disabled={!open}
            onClick={remove}
          >
            <Trash2 />
          </IconButton>
        </div>
        {notes.map((note) => (
          <SidePanelRow
            key={note.id}
            aria-current={note.id === openId ? 'true' : undefined}
            onClick={() => show(note.id)}
          >
            {titleOf(note.text)}
          </SidePanelRow>
        ))}
      </div>
      <div className="flex min-h-0 flex-col">
        {open && (
          <ScrollRegion>
            <div className="flex min-h-full flex-col">
              <div className="flex-1">
                <MarkdownEditor
                  fileId={String(open.id)}
                  doc={open.text}
                  label="Note"
                  viewRef={viewRef}
                  lineWrapping
                  grow
                  extensions={extensions}
                  className="pt-4"
                />
              </div>
            </div>
          </ScrollRegion>
        )}
      </div>
    </div>
  )
}
