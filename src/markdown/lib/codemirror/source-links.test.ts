import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { afterEach, expect, test, vi } from 'vitest'
import {
  createExtensions,
  createReadOnlyReconfigureEffects,
} from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { sourceLinks } from '@memomori-app/shade/markdown/lib/codemirror/source-links'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const views: EditorView[] = []

afterEach(() => {
  for (const view of views.splice(0)) view.destroy()
})

function setup(doc: string, readOnly = true) {
  const openLink = vi.fn()
  const view = new EditorView({
    parent: document.body,
    state: EditorState.create({
      doc,
      extensions: createExtensions(defaultEditorPreferences, {
        readOnly,
        extensions: [sourceLinks(openLink)],
      }),
    }),
  })
  views.push(view)
  const links = () => [
    ...new Set(
      [...view.dom.querySelectorAll('[data-live-link]')].map((el) =>
        el.getAttribute('data-live-link'),
      ),
    ),
  ]
  return { view, openLink, links }
}

test('every kind of link in read-only source opens with a click', async () => {
  const { view, openLink, links } = setup(
    [
      '---',
      'source: https://example.com/property',
      '---',
      '',
      '[site](https://example.com) https://example.com/bare <https://example.com/auto>',
      '',
      '[named][Ref] and [[plan|the plan]]',
      '',
      '| a |',
      '| --- |',
      '| [[plan\\|cell]] |',
      '',
      '[ref]: https://example.com/ref',
    ].join('\n'),
  )
  const expected = [
    'https://example.com/property',
    '[site](https://example.com)',
    'https://example.com/bare',
    'https://example.com/auto',
    '[named][Ref]\n\n[ref]: https://example.com/ref',
    '[[plan|the plan]]',
    '[[plan|cell]]',
    'https://example.com/ref',
  ]
  await vi.waitFor(() => expect(links()).toEqual(expected))

  for (const source of expected) {
    const el = [...view.dom.querySelectorAll('[data-live-link]')].find(
      (link) => link.getAttribute('data-live-link') === source,
    )
    el!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  }
  expect(openLink.mock.calls.map(([source]) => source)).toEqual(expected)
})

test('a reference link finds its definition whatever the spacing and case', async () => {
  const { links } = setup('[a][Foo  Bar]\n\n[foo bar]: https://example.com/a')
  await vi.waitFor(() =>
    expect(links()[0]).toBe(
      '[a][Foo  Bar]\n\n[foo bar]: https://example.com/a',
    ),
  )
})

test('code, escaped links, embeds and pictures are not links', () => {
  const { links } = setup(
    '`https://example.com` `[[plan]]` \\[[plan]] ![[plan]] ![alt](a.png)',
  )
  expect(links()).toEqual([])
})

test('a click places the caret instead once the source can be edited', () => {
  const { view, links } = setup('[[plan]]')
  expect(links()).toEqual(['[[plan]]'])
  view.dispatch({ effects: createReadOnlyReconfigureEffects(false) })
  expect(links()).toEqual([])
  view.dispatch({ effects: createReadOnlyReconfigureEffects(true) })
  expect(links()).toEqual(['[[plan]]'])
})
