import { useRef, useState } from 'react'
import { expect, test, vi } from 'vitest'
import { render } from '@testing-library/react'
import { selectAll } from '@codemirror/commands'
import type { EditorView } from '@codemirror/view'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { usePaneSync } from '@memomori-app/shade/markdown/hooks/use-pane-sync'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'

const ONE_PER_ROW = `${'wide'.repeat(7)} `
const PARAGRAPHS = Array.from({ length: 150 }, (_, i) =>
  i % 3 === 0 ? ONE_PER_ROW.repeat(12) : `Paragraph ${i}`,
)
const DOC = PARAGRAPHS.join('\n\n')

const preferences = {
  vimMode: false,
  vimEnterNewLine: false,
  gutter: false,
  lineNumber: false,
  relativeNumber: false,
  autoCloseTag: true,
  lineWrapping: true,
}

let view: EditorView

function Split() {
  const viewRef = useRef<EditorView | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const [viewMounted, setViewMounted] = useState(false)
  usePaneSync({
    active: viewMounted,
    viewRef,
    previewRef,
    viewMounted,
    content: DOC,
    fileKey: 'doc',
  })

  return (
    <div style={{ display: 'flex', height: 400, width: 800 }}>
      <div style={{ width: 400, height: 400 }}>
        <CodeEditor
          doc={DOC}
          extensions={createExtensions(preferences)}
          viewRef={viewRef}
          onMount={() => {
            view = viewRef.current!
            setViewMounted(true)
          }}
          style={{ height: '100%' }}
        />
      </div>
      <div
        ref={previewRef}
        data-testid="preview"
        style={{ width: 400, height: 400, overflow: 'auto' }}
      >
        {PARAGRAPHS.map((text, i) => (
          <p key={i} data-source-line-start={i * 2} style={{ margin: 16 }}>
            {text}
          </p>
        ))}
      </div>
    </div>
  )
}

function setup() {
  const { getByTestId } = render(<Split />)
  return getByTestId('preview')
}

function scrollBy(pane: HTMLElement, top: number) {
  pane.dispatchEvent(new WheelEvent('wheel', { bubbles: true }))
  pane.scrollTop = top
}

function previewLine(preview: HTMLElement) {
  const { top } = preview.getBoundingClientRect()
  const block = [...preview.querySelectorAll('p')].find(
    (el) => el.getBoundingClientRect().bottom > top,
  )!
  return Number(block.dataset.sourceLineStart) + 1
}

function editorLine() {
  const { top } = view.scrollDOM.getBoundingClientRect()
  const block = view.lineBlockAtHeight(top - view.documentTop)
  return view.state.doc.lineAt(block.from).number
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 300))

test.each(['preview', 'editor'])(
  'the two sides stay level as the %s scrolls past lines whose height was only guessed',
  async (driver) => {
    const preview = setup()
    await settled()
    const pane = driver === 'preview' ? preview : view.scrollDOM

    for (const top of [2000, 5000, 9000, 14000]) {
      scrollBy(pane, top)
      await settled()
      expect(Math.abs(editorLine() - previewLine(preview))).toBeLessThanOrEqual(
        2,
      )
    }
    expect(editorLine()).toBeGreaterThan(40)
  },
)

test('selecting the whole note leaves the preview where it is', async () => {
  const preview = setup()
  await settled()
  const scrollTo = vi.spyOn(preview, 'scrollTo')

  selectAll(view)
  await settled()

  expect(view.state.selection.main.to).toBe(DOC.length)
  expect(scrollTo).not.toHaveBeenCalled()
  expect(preview.scrollTop).toBe(0)
})
