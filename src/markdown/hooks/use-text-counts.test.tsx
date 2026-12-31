import { useState } from 'react'
import { act, render, screen } from '@testing-library/react'
import type { EditorView } from '@codemirror/view'
import { test } from 'vitest'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { useTextCounts } from '@memomori-app/shade/markdown/hooks/use-text-counts'

let view: EditorView | null = null

function Counted({ doc }: { doc: string }) {
  const [mounted, setMounted] = useState<EditorView | null>(null)
  const counts = useTextCounts(mounted)
  view = mounted
  return (
    <>
      <MarkdownEditor doc={doc} onMount={setMounted} />
      <output>{JSON.stringify(counts)}</output>
    </>
  )
}

test('follows the text and the selection', async () => {
  render(<Counted doc="One two." />)
  await screen.findByText('{"words":2,"sentences":1}')

  act(() => view!.dispatch({ changes: { from: 8, insert: ' Three.' } }))
  await screen.findByText('{"words":3,"sentences":2}')

  act(() => view!.dispatch({ selection: { anchor: 0, head: 3 } }))
  await screen.findByText(
    '{"words":3,"sentences":2,"selected":{"words":1,"sentences":1}}',
  )

  act(() => view!.dispatch({ selection: { anchor: 0 } }))
  await screen.findByText('{"words":3,"sentences":2}')
})

test('counts a note too long to read at once', async () => {
  render(<Counted doc={'A line of *six* short words.\n\n'.repeat(30_000)} />)
  await screen.findByText('{"words":180000,"sentences":30000}', undefined, {
    timeout: 10_000,
  })
})
