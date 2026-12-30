import { useMemo, useRef, useState } from 'react'
import { renderToHtml } from '@memomori-app/charon/parser'
import type { EditorView } from '@codemirror/view'
import type { Meta, StoryObj } from '@storybook/react-vite'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { TableMenu } from '@memomori-app/shade/markdown/components/organisms/table-menu'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  liveView,
  type TableMenuRequest,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { tableMenus } from '@memomori-app/shade/markdown/test-fixtures/editor-tools'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const note = `Point at a table, or click a cell, to see its handles.

| Plant | Every  | Where                   |
| :---- | -----: | ----------------------- |
| Fern  | 2 days | **North** window        |
| Basil | 1 day  | Kitchen, by the [[sink]] |
| Mint  | 3 days |                         |

Water in the morning.
`

function NoteWithTable({ doc }: { doc: string }) {
  const viewRef = useRef<EditorView>(null)
  const [request, setRequest] = useState<TableMenuRequest | null>(null)
  const extensions = useMemo(
    () =>
      createExtensions(defaultEditorPreferences, {
        extensions: [
          liveView({
            draw: drawHtml(renderToHtml),
            openLink: (source) => console.info('Open', source),
            openTableMenu: setRequest,
          }),
        ],
      }),
    [],
  )

  return (
    <>
      <CodeEditor
        doc={doc}
        viewRef={viewRef}
        extensions={extensions}
        className="h-96"
      />
      <TableMenu
        request={request}
        viewRef={viewRef}
        rowTitle="Row"
        columnTitle="Column"
        row={tableMenus[0]!.groups}
        column={tableMenus[1]!.groups}
        onClose={() => setRequest(null)}
      />
    </>
  )
}

const meta = {
  title: 'Organisms/TableMenu',
  component: NoteWithTable,
  args: { doc: note },
} satisfies Meta<typeof NoteWithTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
