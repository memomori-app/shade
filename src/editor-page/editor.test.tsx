import { act, render } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { beforeEach, expect, test, vi } from 'vitest'
import '../../.storybook/styles.css'
import { Editor } from '@memomori-app/shade/editor-page/editor'
import type {
  FromPage,
  PageSettings,
  ToPage,
} from '@memomori-app/shade/editor-page/protocol'

const settings: PageSettings = {
  colorScheme: 'dark',
  colors: { surfaceHover: '#123456' },
  label: 'Note',
  live: true,
  readOnly: false,
  tableMenu: false,
}

let sent: FromPage[] = []

const receive = (message: ToPage) =>
  act(async () => window.shadeEditor!.receive(message))

const content = () => document.querySelector<HTMLElement>('.cm-content')!

beforeEach(async () => {
  sent = []
  window.ReactNativeWebView = {
    postMessage: (message) => sent.push(JSON.parse(message)),
  }
  render(<Editor />)
  await receive({ type: 'settings', settings })
})

const show = (doc: string, fileId = 'ferns') =>
  receive({ type: 'document', fileId, doc })

test('the page says when it is ready and takes the colors', () => {
  expect(sent).toContainEqual({ type: 'ready' })
  const { style } = document.documentElement
  expect(style.getPropertyValue('--theme-surface-hover')).toBe('#123456')
  expect(style.colorScheme).toBe('dark')
})

test('typing reports the text with its file, and opening a file does not', async () => {
  await show('Fern')
  await userEvent.click(content())
  await userEvent.keyboard('{End}s')

  await vi.waitFor(() =>
    expect(sent).toContainEqual({
      type: 'change',
      fileId: 'ferns',
      doc: 'Ferns',
    }),
  )
  expect(sent.filter(({ type }) => type === 'change')).toHaveLength(1)
})

test('switching files first reports what was typed in the last one', async () => {
  await show('Fern')
  await userEvent.click(content())
  await userEvent.keyboard('{End}s')
  await show('Moss', 'moss')

  expect(sent).toContainEqual({ type: 'change', fileId: 'ferns', doc: 'Ferns' })
  expect(content().textContent).toBe('Moss')
})

test('a change from outside never overwrites newer typing', async () => {
  await show('Fern')
  await userEvent.click(content())
  await userEvent.keyboard('{End}s')
  await receive({
    type: 'document',
    fileId: 'ferns',
    doc: 'Moss',
    replaces: 'Fern',
  })

  expect(content().textContent).toBe('Ferns')
})

test('a change from outside shows when nothing was typed since', async () => {
  await show('Fern')
  await receive({
    type: 'document',
    fileId: 'ferns',
    doc: 'Moss',
    replaces: 'Fern',
  })

  expect(content().textContent).toBe('Moss')
  expect(sent.filter(({ type }) => type === 'change')).toEqual([])
})

test('a command edits the text', async () => {
  await show('')
  await receive({ type: 'command', command: 'bold' })

  await vi.waitFor(() =>
    expect(sent).toContainEqual({
      type: 'change',
      fileId: 'ferns',
      doc: '****',
    }),
  )
})

test('an image is asked for by its path and shows the answer', async () => {
  const url = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='
  await show('Intro\n\n![Fern](fern.png)\n')
  await vi.waitFor(() =>
    expect(sent).toContainEqual({ type: 'image', path: 'fern.png' }),
  )
  await receive({ type: 'image', path: 'fern.png', url })

  await vi.waitFor(() =>
    expect(content().querySelector('img')?.getAttribute('src')).toBe(url),
  )
})

test('another file with the same image path asks for its own image', async () => {
  const fern = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='
  const moss = 'data:image/gif;base64,R0lGODlhAgACAAAAACw='
  const image = () => content().querySelector('img')?.getAttribute('src')
  await show('Intro\n\n![Fern](fern.png)\n')
  await receive({ type: 'image', path: 'fern.png', url: fern })
  await vi.waitFor(() => expect(image()).toBe(fern))

  await show('Intro\n\n![Fern](fern.png)\n', 'moss')
  await vi.waitFor(() =>
    expect(sent.filter(({ type }) => type === 'image')).toHaveLength(2),
  )
  await receive({ type: 'image', path: 'fern.png', url: moss })
  await vi.waitFor(() => expect(image()).toBe(moss))
})

const TABLE = '| Plant | Pots |\n| --- | --- |\n| Fern | 2 |\n'

const handle = (label: string) =>
  document.querySelector<HTMLElement>(`[aria-label="${label}"]`)

test('a table handle opens the menu in the app, and its command edits the table', async () => {
  await receive({
    type: 'settings',
    settings: { ...settings, tableMenu: true },
  })
  await show(TABLE)
  await userEvent.click(document.querySelectorAll('.cm-live-cell')[2]!)
  await vi.waitFor(() => expect(handle('Row options')).not.toBeNull())
  handle('Row options')!.click()
  expect(sent).toContainEqual({ type: 'tableMenu', axis: 'row' })

  await receive({ type: 'command', command: 'deleteRow' })
  await vi.waitFor(() =>
    expect(sent).toContainEqual({
      type: 'change',
      fileId: 'ferns',
      doc: '| Plant | Pots |\n| --- | --- |\n',
    }),
  )
})

test('an app without a table menu gets no handles', async () => {
  await show(TABLE)
  await userEvent.click(document.querySelectorAll('.cm-live-cell')[2]!)
  await vi.waitFor(() => expect(handle('Add row')).not.toBeNull())

  expect(handle('Row options')).toBeNull()
})
