import { useMemo, useRef, useState } from 'react'
import { renderToHtml } from '@memomori-app/charon/parser'
import { render, screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { EditorView } from '@codemirror/view'
import '../../../../test-styles.css'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { EditorContextMenu } from '@memomori-app/shade/markdown/components/organisms/editor-context-menu'
import { LayoutMenu } from '@memomori-app/shade/markdown/components/organisms/layout-menu'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  liveView,
  type LayoutMenuRequest,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { layoutMenus } from '@memomori-app/shade/markdown/lib/layout-tools'

function Note({ doc }: { doc: string }) {
  const viewRef = useRef<EditorView>(null)
  const [request, setRequest] = useState<LayoutMenuRequest | null>(null)
  const extensions = useMemo(
    () =>
      liveView({
        draw: drawHtml(renderToHtml),
        openLink: () => {},
        openLayoutMenu: setRequest,
      }),
    [],
  )

  return (
    <>
      <EditorContextMenu
        viewRef={viewRef}
        groups={[]}
        layoutMenus={layoutMenus}
      >
        <MarkdownEditor
          doc={doc}
          viewRef={viewRef}
          extensions={extensions}
          grow
          lineWrapping
        />
      </EditorContextMenu>
      <LayoutMenu
        request={request}
        viewRef={viewRef}
        menus={layoutMenus}
        onClose={() => setRequest(null)}
      />
    </>
  )
}

async function setup(doc: string, caret: string) {
  const { container } = render(<Note doc={doc} />)
  const view = await waitFor(
    () => EditorView.findFromDOM(container.querySelector('.cm-editor')!)!,
  )
  view.focus()
  view.dispatch({
    selection: { anchor: doc.indexOf(caret) },
    userEvent: 'select',
  })
  return view
}

const text = (view: EditorView) => view.state.doc.toString()

const openOptions = async () =>
  userEvent.click(await screen.findByLabelText('Layout options'), {
    timeout: 3000,
  })

const GRID = '::: grid\n::: column\none\n:::\n::: column\ntwo\n:::\n:::'

test('the options menu sets an option and leaves the caret in its part', async () => {
  await page.viewport(1200, 800)
  const view = await setup(GRID, 'two')
  await openOptions()
  await userEvent.hover(await screen.findByRole('menuitem', { name: 'Gap' }))
  await userEvent.click(
    await screen.findByRole('menuitemcheckbox', { name: 'Large' }),
  )
  expect(text(view)).toContain('::: grid {gap=large}\n')
  await waitFor(() => expect(view.hasFocus).toBe(true))
  await userEvent.keyboard('X')
  expect(text(view)).toContain('Xtwo')
})

test('a part is moved and deleted from the options menu', async () => {
  await page.viewport(1200, 800)
  const view = await setup(GRID, 'two')
  await openOptions()
  await userEvent.click(await screen.findByText('Move column back'))
  expect(text(view).indexOf('two')).toBeLessThan(text(view).indexOf('one'))
  await openOptions()
  await userEvent.click(await screen.findByText('Delete column'))
  expect(text(view)).toBe('::: grid\n::: column\none\n:::\n:::')
})

test('a tap opens the options and their lists on a phone', async () => {
  await page.viewport(390, 800)
  const view = await setup(
    '::: steps\n::: step {title=A}\none\n:::\n:::',
    'one',
  )
  await openOptions()
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Marker' }))
  await userEvent.click(
    await screen.findByRole('menuitemcheckbox', { name: 'Number' }),
  )
  expect(text(view)).toContain('::: steps {marker=number}\n')
  await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  await waitFor(() => expect(view.hasFocus).toBe(true))
})

test('an alert changes color and keeps its title', async () => {
  await page.viewport(1200, 800)
  const view = await setup(':::warning Low tide\nWait.\n:::', 'Wait')
  await openOptions()
  await userEvent.hover(await screen.findByRole('menuitem', { name: 'Color' }))
  await userEvent.click(
    await screen.findByRole('menuitemcheckbox', { name: 'Danger' }),
  )
  expect(text(view)).toBe(':::danger Low tide\nWait.\n:::')
})

test('a right-click on a part that is not open offers its actions', async () => {
  await page.viewport(1200, 800)
  const view = await setup(`above\n\n${GRID}`, 'above')
  await userEvent.click(await screen.findByText('two'), { button: 'right' })
  await userEvent.hover(await screen.findByRole('menuitem', { name: 'Column' }))
  await userEvent.click(await screen.findByText('Add column after'))
  await waitFor(() => {
    expect(view.hasFocus).toBe(true)
    const { node, offset } = view.domAtPos(view.state.selection.main.head)
    const selection = document.getSelection()!
    expect([selection.focusNode, selection.focusOffset]).toEqual([node, offset])
  })
  await userEvent.keyboard('three')
  expect(text(view)).toContain('two\n:::\n::: column\nthree\n:::\n:::')
})
