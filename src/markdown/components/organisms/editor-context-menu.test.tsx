import { fireEvent, render, screen } from '@testing-library/react'
import { createRef, type ComponentProps } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { EditorContextMenu } from '@memomori-app/shade/markdown/components/organisms/editor-context-menu'
import {
  gridTables,
  readTable,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import {
  insertGroup,
  tableMenus,
} from '@memomori-app/shade/markdown/test-fixtures/editor-tools'
import { editorTools } from '@memomori-app/shade/markdown/lib/editor-tools'

const insertInline = vi.fn()
const insertBlock = vi.fn()
const insertEmbed = vi.fn()

vi.mock('@memomori-app/shade/markdown/lib/codemirror/insert-markdown', () => ({
  insertInline: (...args: unknown[]) => insertInline(...args),
  insertBlock: (...args: unknown[]) => insertBlock(...args),
  insertEmbed: (...args: unknown[]) => insertEmbed(...args),
}))

beforeEach(() => {
  insertInline.mockReset()
  insertBlock.mockReset()
  insertEmbed.mockReset()
})

function setup(
  props: {
    view?: EditorView | null
    groups?: ComponentProps<typeof EditorContextMenu>['groups']
    disabled?: boolean
  } = {},
) {
  const view = props.view === undefined ? new EditorView() : props.view
  const viewRef = createRef<EditorView | null>() as {
    current: EditorView | null
  }
  viewRef.current = view

  render(
    <EditorContextMenu
      viewRef={viewRef}
      groups={props.groups ?? [insertGroup]}
      disabled={props.disabled}
      tableMenus={tableMenus}
    >
      <div data-testid="surface">editor</div>
    </EditorContextMenu>,
  )

  const openMenu = () => fireEvent.contextMenu(screen.getByTestId('surface'))
  const item = (name: string) => screen.getByRole('menuitem', { name })
  return { view, openMenu, item }
}

describe('EditorContextMenu insertions', () => {
  test('each markdown item inserts its own delimiters around the selection', () => {
    const { view, openMenu, item } = setup()

    const cases: [string, string, string][] = [
      ['Link', '[', '](url)'],
      ['Image / Video', '![', '](url)'],
      ['Wikilink', '[[', ']]'],
    ]

    for (const [label, before, after] of cases) {
      openMenu()
      fireEvent.click(item(label))
      expect(insertInline).toHaveBeenLastCalledWith(view, before, after)
    }
    expect(insertInline).toHaveBeenCalledTimes(cases.length)
  })

  test('embed inserts an embed', () => {
    const { view, openMenu, item } = setup()

    openMenu()
    fireEvent.click(item('Embed'))

    expect(insertEmbed).toHaveBeenCalledExactlyOnceWith(view)
  })

  test('does nothing when the editor view is not mounted', () => {
    const { openMenu, item } = setup({ view: null })

    openMenu()
    fireEvent.click(item('Link'))

    expect(insertInline).not.toHaveBeenCalled()
  })

  test('the menu holds only the tools it is given, in their order', () => {
    const run = vi.fn()
    const { view, openMenu, item } = setup({
      groups: [
        [editorTools.table, editorTools.link],
        [{ ...editorTools.embed, run }],
      ],
    })

    openMenu()
    expect(
      screen.getAllByRole('menuitem').map((entry) => entry.textContent),
    ).toEqual(['Table', 'Link', 'Embed'])
    fireEvent.click(item('Embed'))
    expect(run).toHaveBeenCalledExactlyOnceWith(view)
    expect(insertInline).not.toHaveBeenCalled()
  })

  test('leaves the right click to the browser while disabled', () => {
    const { openMenu } = setup({ disabled: true })
    const reachedBrowser = openMenu()

    expect(reachedBrowser).toBe(true)
    expect(screen.queryByRole('menuitem', { name: 'Link' })).toBeNull()
  })
})

// The picker grid is plain divs, so the cells are addressed by shape.
function tableCells() {
  return Array.from(document.querySelectorAll<HTMLElement>('div.size-4'))
}

describe('EditorContextMenu table picker', () => {
  test('a single cell inserts a header and separator with no body row', () => {
    const { view, openMenu, item } = setup()
    openMenu()
    fireEvent.click(item('Table'))

    fireEvent.click(tableCells()[0])

    expect(insertBlock).toHaveBeenCalledWith(view, '| Column 1 |\n| -------- |')
    expect(tableCells()).toHaveLength(0)
  })

  test('a 2x3 selection inserts one body row per extra row', () => {
    const { view, openMenu, item } = setup()
    openMenu()
    fireEvent.click(item('Table'))

    fireEvent.click(tableCells()[5])

    expect(insertBlock).toHaveBeenCalledWith(
      view,
      [
        '| Column 1 | Column 2 | Column 3 |',
        '| -------- | -------- | -------- |',
        '| Cell     | Cell     | Cell     |',
      ].join('\n'),
    )
  })

  test('inserts nothing when the picker is dismissed without a choice', () => {
    const { openMenu, item } = setup()
    openMenu()
    fireEvent.click(item('Table'))

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(tableCells()).toHaveLength(0)
    expect(insertBlock).not.toHaveBeenCalled()
  })
})

test('a table cell also offers its row and column actions', async () => {
  const doc = 'above\n\n| a | b |\n| --- | --- |\n| 1 | 2 |'
  const table = { from: 7, to: doc.length }
  const view = new EditorView({
    state: EditorState.create({
      doc,
      selection: { anchor: doc.indexOf('1') },
      extensions: gridTables.compute(['doc'], (state) =>
        state.doc.length < table.to ? [] : [readTable(state.doc, table)],
      ),
    }),
  })
  const { openMenu, item } = setup({ view })
  openMenu()
  expect(item('Column')).toBeDefined()
  fireEvent.click(item('Row'))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete row' }))
  expect(view.state.doc.toString()).toBe('above\n\n| a | b |\n| --- | --- |')

  view.dispatch({ selection: { anchor: 0 } })
  openMenu()
  expect(screen.queryByRole('menuitem', { name: 'Row' })).toBeNull()
})
