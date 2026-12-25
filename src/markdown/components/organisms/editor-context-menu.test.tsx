import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import type { EditorView } from '@codemirror/view'
import {
  EditorContextMenu,
  type ClipboardActions,
} from '@memomori-app/shade/markdown/components/organisms/editor-context-menu'

const insertInline = vi.fn()
const insertBlock = vi.fn()

vi.mock('@memomori-app/shade/markdown/lib/codemirror/insert-markdown', () => ({
  insertInline: (...args: unknown[]) => insertInline(...args),
  insertBlock: (...args: unknown[]) => insertBlock(...args),
}))

beforeEach(() => {
  insertInline.mockReset()
  insertBlock.mockReset()
})

function setup(
  props: {
    view?: EditorView | null
    onFormat?: () => void
    onEmbed?: () => void
    disabled?: boolean
    clipboard?: ClipboardActions
  } = {},
) {
  const view =
    props.view === undefined
      ? ({ id: 'view' } as unknown as EditorView)
      : props.view
  const viewRef = createRef<EditorView | null>() as {
    current: EditorView | null
  }
  viewRef.current = view

  render(
    <EditorContextMenu
      viewRef={viewRef}
      onFormat={props.onFormat}
      onEmbed={props.onEmbed}
      clipboard={props.clipboard}
      disabled={props.disabled}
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

  test('without a handler of its own, embed puts its brackets around the selection', () => {
    const { view, openMenu, item } = setup()

    openMenu()
    expect(screen.queryByRole('menuitem', { name: 'Paste' })).toBeNull()
    fireEvent.click(item('Embed'))

    expect(insertInline).toHaveBeenCalledExactlyOnceWith(view, '![[', ']]')
  })

  test('cut, copy and paste show for an app that handles them', () => {
    const clipboard = { onCut: vi.fn(), onCopy: vi.fn(), onPaste: vi.fn() }
    const { openMenu, item } = setup({ clipboard })

    openMenu()
    fireEvent.click(item('Paste'))

    expect(clipboard.onPaste).toHaveBeenCalledTimes(1)
  })

  test('does nothing when the editor view is not mounted', () => {
    const { openMenu, item } = setup({ view: null })

    openMenu()
    fireEvent.click(item('Link'))

    expect(insertInline).not.toHaveBeenCalled()
  })

  test('embed and format delegate to their callbacks', () => {
    const onEmbed = vi.fn()
    const onFormat = vi.fn()
    const { openMenu, item } = setup({ onEmbed, onFormat })

    openMenu()
    fireEvent.click(item('Embed'))
    expect(onEmbed).toHaveBeenCalledTimes(1)

    openMenu()
    fireEvent.click(item('Format'))
    expect(onFormat).toHaveBeenCalledTimes(1)
  })

  test('hides the format entry when no formatter is available', () => {
    const { openMenu } = setup()
    openMenu()

    expect(screen.queryByRole('menuitem', { name: 'Format' })).toBeNull()
  })

  test('suppresses the whole menu while disabled', () => {
    const { openMenu } = setup({ disabled: true })
    openMenu()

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
