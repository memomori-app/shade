import { fireEvent, render, screen } from '@testing-library/react'
import { useRef, type ComponentProps } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import type { EditorView } from '@codemirror/view'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { EditorToolbar } from '@memomori-app/shade/markdown/components/organisms/editor-toolbar'
import { useEditorFocused } from '@memomori-app/shade/markdown/hooks/use-editor-focused'
import { toolbarGroups } from '@memomori-app/shade/markdown/test-fixtures/editor-tools'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'
import { setKeybindings } from '@memomori-app/shade/core/lib/shortcuts'

import '../../../../test-styles.css'

function setup(
  doc = 'milk',
  groups: ComponentProps<typeof EditorToolbar>['groups'] = toolbarGroups,
) {
  let view: EditorView | null = null
  function Editor() {
    const viewRef = useRef<EditorView>(null)
    return (
      <div data-testid="port" style={{ height: 200, overflowY: 'auto' }}>
        <MarkdownEditor
          fileId="list.md"
          doc={doc}
          grow
          viewRef={viewRef}
          onMount={() => {
            view = viewRef.current
          }}
        />
        <EditorToolbar label="Formatting" viewRef={viewRef} groups={groups} />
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

  await userEvent.click(tool('Bold'))
  expect(view.state.doc.toString()).toBe('****milk')

  await userEvent.click(tool('Undo'))
  expect(view.state.doc.toString()).toBe('milk')
  expect(view.hasFocus).toBe(true)
  expect(blurred).not.toHaveBeenCalled()
})

test.each([
  ['Heading', 'Heading 2', '## milk'],
  ['List', 'Task list', '- [ ] milk'],
])('%s opens a menu that edits the note', async (menu, item, text) => {
  const { view } = setup()
  view.focus()
  await userEvent.click(tool(menu))
  await userEvent.click(
    await screen.findByRole('menuitem', { name: new RegExp(item) }),
  )

  expect(view.state.doc.toString()).toBe(text)
  await vi.waitFor(() => {
    expect(screen.queryByRole('menu')).toBeNull()
    expect(view.hasFocus).toBe(true)
  })
})

test('a menu shows the keys of its tools as the user set them', async () => {
  setKeybindings({ heading1: ['Mod-Shift-q'] })
  setup()
  await userEvent.click(tool('Heading'))
  const item = await screen.findByRole('menuitem', { name: /Heading 1/ })
  expect([...item.querySelectorAll('kbd')].at(-1)?.textContent).toBe('Q')
  setKeybindings({})
})

test('closing a menu with Escape returns to the note', async () => {
  const { view } = setup()
  view.focus()
  await userEvent.click(tool('List'))
  await screen.findByRole('menu')
  await userEvent.keyboard('{Escape}')

  await vi.waitFor(() => expect(view.hasFocus).toBe(true))
  expect(view.state.doc.toString()).toBe('milk')
})

const LONG = Array(60).fill('line').join('\n')

test('the toolbar stays in view while the note scrolls', () => {
  const { port } = setup(LONG)
  for (const top of [0, 200, 400]) {
    port.scrollTop = top
    fireEvent.scroll(port)
    const bar = screen.getByRole('toolbar').getBoundingClientRect()
    const { top: portTop, bottom } = port.getBoundingClientRect()
    expect(bar.top).toBeGreaterThan(portTop)
    expect(bar.bottom).toBeLessThanOrEqual(bottom)
  }
})

test('the end of the note scrolls clear of the toolbar', () => {
  const { view, port } = setup(LONG)
  port.scrollTop = port.scrollHeight
  const bar = screen.getByRole('toolbar').getBoundingClientRect()
  const lastLine = view.contentDOM.lastElementChild!.getBoundingClientRect()
  const above = bar.top - lastLine.bottom
  const below = port.getBoundingClientRect().bottom - bar.bottom
  expect(Math.abs(above - below)).toBeLessThan(1)
})

test('the caret scrolls clear of the toolbar', async () => {
  const { view } = setup(LONG)
  const { from } = view.state.doc.line(30)
  view.dispatch({ selection: { anchor: from }, scrollIntoView: true })
  await vi.waitFor(() => {
    const bar = screen.getByRole('toolbar').getBoundingClientRect()
    const caret = view.coordsAtPos(from)!
    expect(caret.bottom).toBeLessThanOrEqual(bar.top)
    expect(caret.top).toBeGreaterThan(0)
  })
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

test('the bar holds only the tools it is given, in their order', () => {
  const run = vi.fn()
  const { view } = setup('milk', [
    [editorTools.italic, editorTools.bold],
    [{ ...editorTools.embed, run }],
  ])
  const bar = screen.getByRole('toolbar')
  expect(
    [...bar.querySelectorAll('button')].map((button) => button.ariaLabel),
  ).toEqual(['Italic', 'Bold', 'Embed'])
  expect(bar.querySelectorAll('[role="separator"]')).toHaveLength(1)

  fireEvent.click(tool('Embed'))
  expect(run).toHaveBeenCalledExactlyOnceWith(view)
  expect(view.state.doc.toString()).toBe('milk')
})

test('a toolbar for the keyboard shows while the note has the focus', async () => {
  const lock = vi.fn()
  const menu = {
    label: 'List',
    Icon: editorTools.bulletList.Icon,
    items: [
      editorTools.bulletList,
      { ...editorTools.taskList, label: 'More', items: [editorTools.taskList] },
    ],
  }
  let view: EditorView | null = null
  function Editor() {
    const viewRef = useRef<EditorView>(null)
    const focused = useEditorFocused(viewRef)
    return (
      <>
        <MarkdownEditor
          fileId="list.md"
          doc="milk"
          grow
          viewRef={viewRef}
          onMount={() => {
            view = viewRef.current
          }}
        />
        {focused && (
          <EditorToolbar
            docked
            label="Formatting"
            viewRef={viewRef}
            groups={[[editorTools.heading, menu]]}
            end={<button onClick={lock}>Lock</button>}
          />
        )}
        <input aria-label="Name" />
      </>
    )
  }
  render(<Editor />)
  expect(screen.queryByRole('toolbar')).toBeNull()

  await userEvent.click(view!.contentDOM)
  await userEvent.click(tool('Heading'))
  await userEvent.click(tool('Lock'))
  expect(view!.state.doc.toString()).toBe('# milk')
  expect(lock).toHaveBeenCalledOnce()
  expect(view!.hasFocus).toBe(true)

  await userEvent.click(tool('List'))
  await userEvent.click(
    await screen.findByRole('menuitem', { name: /Bullet list/ }),
  )
  expect(view!.state.doc.toString()).toBe('- milk')
  await vi.waitFor(() => expect(view!.hasFocus).toBe(true))

  await userEvent.click(tool('List'))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'More' }))
  await userEvent.click(
    await screen.findByRole('menuitem', { name: /Task list/ }),
  )
  expect(view!.state.doc.toString()).toBe('- [ ] milk')
  await vi.waitFor(() => expect(view!.hasFocus).toBe(true))
  expect(screen.getByRole('toolbar')).toBeTruthy()

  await userEvent.click(screen.getByRole('textbox', { name: 'Name' }))
  expect(screen.queryByRole('toolbar')).toBeNull()
})
