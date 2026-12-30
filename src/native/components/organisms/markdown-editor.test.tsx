import type { ComponentProps, Ref } from 'react'
import { useImperativeHandle } from 'react'
import { act, render } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import type { FromPage, ToPage } from '@memomori-app/shade/editor-page/protocol'
import { MarkdownEditor } from '@memomori-app/shade/native/components/organisms/markdown-editor'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

const page = vi.hoisted(() => ({
  sent: [] as unknown[],
  onMessage: null as
    | ((event: { nativeEvent: { data: string } }) => void)
    | null,
}))

vi.mock('react-native-webview', () => ({
  WebView: function WebView({
    ref,
    onMessage,
  }: {
    ref: Ref<unknown>
    onMessage: typeof page.onMessage
  }) {
    page.onMessage = onMessage
    useImperativeHandle(ref, () => ({
      injectJavaScript: (code: string) =>
        page.sent.push(JSON.parse(code.match(/receive\((.*)\);true$/)![1]!)),
    }))
    return null
  },
}))

const fromPage = (message: FromPage) =>
  act(async () =>
    page.onMessage!({ nativeEvent: { data: JSON.stringify(message) } }),
  )

const documents = () =>
  (page.sent as ToPage[]).filter(({ type }) => type === 'document')

type Props = Partial<ComponentProps<typeof MarkdownEditor>>
const editor = (props: Props) => (
  <ThemeProvider>
    <MarkdownEditor fileId="ferns" doc="Fern" label="Note" {...props} />
  </ThemeProvider>
)

beforeEach(() => {
  page.sent = []
})

test('the document waits until the page is ready', async () => {
  render(editor({}))
  expect(page.sent).toEqual([])

  await fromPage({ type: 'ready' })
  expect(documents()).toEqual([
    { type: 'document', fileId: 'ferns', doc: 'Fern' },
  ])
})

test('typed text that comes back as the doc is not sent to the page again', async () => {
  const onChange = vi.fn()
  const { rerender } = render(editor({ onChange }))
  await fromPage({ type: 'ready' })
  await fromPage({ type: 'change', fileId: 'ferns', doc: 'Ferns' })
  expect(onChange).toHaveBeenCalledWith('Ferns', 'ferns')

  rerender(editor({ onChange, doc: 'Ferns' }))
  expect(documents()).toHaveLength(1)
})

test('a change from outside names the text it replaces', async () => {
  const { rerender } = render(editor({}))
  await fromPage({ type: 'ready' })
  rerender(editor({ doc: 'Moss' }))

  expect(documents().at(-1)).toEqual({
    type: 'document',
    fileId: 'ferns',
    doc: 'Moss',
    replaces: 'Fern',
  })
})

test('a page that reloads gets the latest document', async () => {
  const { rerender } = render(editor({}))
  await fromPage({ type: 'ready' })
  await fromPage({ type: 'change', fileId: 'ferns', doc: 'Ferns' })
  rerender(editor({ doc: 'Ferns' }))
  await fromPage({ type: 'ready' })

  expect(documents().at(-1)).toEqual({
    type: 'document',
    fileId: 'ferns',
    doc: 'Ferns',
  })
})

test('an image the app cannot find is answered too', async () => {
  render(editor({ resolveImage: () => Promise.reject(new Error('offline')) }))
  await fromPage({ type: 'ready' })
  await fromPage({ type: 'image', path: 'fern.png' })

  expect(page.sent.at(-1)).toEqual({
    type: 'image',
    path: 'fern.png',
    url: null,
  })
})
