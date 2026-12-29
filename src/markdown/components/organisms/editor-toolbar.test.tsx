import { act, fireEvent, render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import type { EditorView } from '@codemirror/view'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { EditorToolbar } from '@memomori-app/shade/markdown/components/organisms/editor-toolbar'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import '../../../../.storybook/styles.css'

const extensions = createExtensions(defaultEditorPreferences, { grow: true })

function setup(doc = 'milk', props: { onEmbed?: () => void } = {}) {
  let view: EditorView | null = null
  function Editor() {
    const viewRef = useRef<EditorView>(null)
    return (
      <div data-testid="port" style={{ height: 200, overflowY: 'auto' }}>
        <CodeEditor
          fileId="list.md"
          doc={doc}
          extensions={extensions}
          viewRef={viewRef}
          onMount={() => {
            view = viewRef.current
          }}
        />
        <EditorToolbar viewRef={viewRef} {...props} />
      </div>
    )
  }
  render(<Editor />)
  return { view: view!, port: screen.getByTestId('port') }
}

const tool = (name: string) => screen.getByRole('button', { name })

test('pressing a tool edits the note and leaves the focus in it', async () => {
  const { view } = setup()
  view.focus()
  const blurred = vi.fn()
  view.contentDOM.addEventListener('blur', blurred)

  await userEvent.click(tool('Task list'))
  expect(view.state.doc.toString()).toBe('- [ ] milk')

  await userEvent.click(tool('Undo'))
  expect(view.state.doc.toString()).toBe('milk')
  expect(view.hasFocus).toBe(true)
  expect(blurred).not.toHaveBeenCalled()
})

test('the toolbar hides as the note scrolls down and returns on the way up', async () => {
  const { port } = setup(Array(60).fill('line').join('\n'))
  const scrollTo = (top: number) => {
    port.scrollTop = top
    act(() => {
      port.dispatchEvent(new Event('scroll'))
    })
  }
  const expectShown = (shown: boolean) =>
    vi.waitFor(
      () => expect(screen.queryByRole('toolbar') !== null).toBe(shown),
      { interval: 1 },
    )

  await expectShown(true)
  scrollTo(200)
  await expectShown(false)
  scrollTo(150)
  await expectShown(true)
})

test('the table picker opens above the toolbar', async () => {
  const { view } = setup()
  fireEvent.click(tool('Table'))
  const cells = await vi.waitFor(
    () => {
      const found = document.querySelectorAll('div.size-4')
      expect(found.length).toBeGreaterThan(0)
      return found
    },
    { interval: 1 },
  )
  fireEvent.click(cells[0]!)

  expect(view.state.doc.toString()).toBe('milk\n| Column 1 |\n| -------- |')
})

test('embed goes to the app when it picks the file itself', () => {
  const onEmbed = vi.fn()
  const { view } = setup('milk', { onEmbed })
  fireEvent.click(tool('Embed'))

  expect(onEmbed).toHaveBeenCalledOnce()
  expect(view.state.doc.toString()).toBe('milk')
})
