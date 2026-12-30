import { afterEach, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { undo } from '@codemirror/commands'
import { Compartment, EditorState, StateEffect } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import {
  createExtensions,
  createReadOnlyReconfigureEffects,
} from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { wikilinkClass } from '@memomori-app/shade/markdown/lib/codemirror/live-view/wikilink-class'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import {
  drawHtml,
  redrawLiveView,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'

const views: EditorView[] = []

afterEach(() => {
  for (const view of views.splice(0)) {
    view.dom.parentElement?.remove()
    view.destroy()
  }
})

function setup(
  doc: string,
  {
    readOnly = false,
    preferences = defaultEditorPreferences,
    formatDate,
    embedSource,
    render: draws = async (source) => `<p>drawn ${source}</p>`,
  }: {
    readOnly?: boolean
    preferences?: typeof defaultEditorPreferences
    formatDate?: (written: string) => string
    embedSource?: 'caret' | 'editable'
    render?: (source: string) => Promise<string>
  } = {},
) {
  const parent = document.createElement('div')
  parent.style.width = '600px'
  document.body.appendChild(parent)
  const openLink = vi.fn()
  const openProperty = vi.fn()
  const render = vi.fn(draws)
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: createExtensions(preferences, {
        readOnly,
        extensions: [
          liveView({
            draw: drawHtml(render),
            openLink,
            openProperty,
            formatDate,
            embedSource,
          }),
        ],
      }),
    }),
  })
  views.push(view)
  return { view, render, openLink, openProperty }
}

const shown = (view: EditorView) => view.contentDOM.innerText.trim()

function putCaret(view: EditorView, text: string) {
  view.focus()
  view.dispatch({
    selection: { anchor: view.state.doc.toString().indexOf(text) },
  })
}

function press(view: EditorView, key: string) {
  view.contentDOM.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  )
}

function click(el: Element) {
  for (const type of ['mousedown', 'mouseup', 'click'])
    el.dispatchEvent(
      new MouseEvent(type, { bubbles: true, cancelable: true, detail: 1 }),
    )
}

test('marks stay hidden until the caret enters the text they style', async () => {
  const { view } = setup('Plain, **bold** and *soft*')
  expect(shown(view)).toBe('Plain, bold and soft')

  putCaret(view, 'bold')
  await vi.waitFor(() => expect(shown(view)).toBe('Plain, **bold** and soft'), {
    interval: 1,
  })

  putCaret(view, 'lain')
  expect(shown(view)).toBe('Plain, bold and soft')
})

test('a heading shows its hashes only while the caret is on its line', async () => {
  const { view } = setup('intro\n\n## Plan')
  expect(shown(view)).toMatch(/\nPlan$/)

  putCaret(view, 'Plan')
  await vi.waitFor(() => expect(shown(view)).toMatch(/## Plan$/), {
    interval: 1,
  })
})

test('marks do not appear under the pointer before the button is released', async () => {
  const { view } = setup('a **bold** word')
  const bold = view.dom.querySelector('.cm-live-strong')!
  const { left, top, width, height } = bold.getBoundingClientRect()
  const at = {
    clientX: left + width / 2,
    clientY: top + height / 2,
    detail: 1,
    bubbles: true,
    cancelable: true,
  }
  view.focus()
  bold.dispatchEvent(new MouseEvent('mousedown', at))
  await vi.waitFor(
    () => expect(view.state.selection.main.head).toBeGreaterThan(3),
    { interval: 1 },
  )
  expect(shown(view)).toBe('a bold word')

  view.contentDOM.dispatchEvent(new MouseEvent('mouseup', at))
  await vi.waitFor(() => expect(shown(view)).toBe('a **bold** word'), {
    interval: 1,
  })
})

test('ticking a checkbox rewrites its task in the source', () => {
  const { view } = setup('- [ ] one\n- [x] two')
  const [one, two] =
    view.dom.querySelectorAll<HTMLInputElement>('.cm-live-checkbox')
  one!.click()
  two!.click()
  expect(view.state.doc.toString()).toBe('- [x] one\n- [ ] two')
})

test('undo takes back a tick, since the editor has the focus after one', () => {
  const { view } = setup('- [ ] one')
  const box = view.dom.querySelector<HTMLInputElement>('.cm-live-checkbox')!
  box.focus()
  box.click()
  expect(view.hasFocus).toBe(true)
  undo(view)
  expect(view.state.doc.toString()).toBe('- [ ] one')
})

test('ticking by touch does not focus the editor, which would raise the keyboard', () => {
  const { view } = setup('- [ ] one')
  const box = view.dom.querySelector<HTMLInputElement>('.cm-live-checkbox')!
  box.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }))
  box.click()
  expect(view.state.doc.toString()).toBe('- [x] one')
  expect(view.hasFocus).toBe(false)
})

test('the block at the caret shows its source when edits follow the focus at once', async () => {
  const { view } = setup('$$\nx\n$$\n\nend')
  view.focus()
  view.dispatch({ selection: { anchor: 3 } })
  view.dispatch({ effects: StateEffect.appendConfig.of([]) })
  await vi.waitFor(
    () => expect(view.dom.querySelector('.cm-live-block')).toBeNull(),
    { interval: 1 },
  )
})

test('a read-only note does not let its checkboxes change', () => {
  const { view } = setup('- [ ] one', { readOnly: true })
  expect(
    view.dom.querySelector<HTMLInputElement>('.cm-live-checkbox')!.disabled,
  ).toBe(true)
})

test('clicking a link opens it and leaves the caret where it was', () => {
  const { view, openLink } = setup(
    'See [[packing|the list]] or [the site](https://example.com)',
  )
  expect(shown(view)).toBe('See the list or the site')
  const [note, site] = view.dom.querySelectorAll('.cm-live-link')
  click(note!)
  click(site!)
  expect(openLink.mock.calls.map(([source]) => source)).toEqual([
    '[[packing|the list]]',
    '[the site](https://example.com)',
  ])
  expect(view.state.selection.main.head).toBe(0)
})

test('math is drawn, while prices, code and emphasis across formulas are left alone', async () => {
  const { view } = setup('$a*b$ and $c*d$ cost $5 or $6, `$x$`')
  await vi.waitFor(
    () =>
      expect(shown(view)).toBe(
        'drawn $a*b$ and drawn $c*d$ cost $5 or $6, $x$',
      ),
    { interval: 1 },
  )
})

test('math blocks below frontmatter replace exactly their own lines', async () => {
  const { view } = setup('---\na: 1\n---\n\nbefore\n\n$$\nx\n$$\n\nafter')
  await vi.waitFor(
    () =>
      expect(view.dom.querySelector('.cm-live-block')?.textContent).toBe(
        'drawn $$\nx\n$$',
      ),
    { interval: 1 },
  )
  expect(shown(view)).toContain('before')
  expect(shown(view)).toContain('after')
})

test('arrow keys step into a drawn math block instead of over it', () => {
  const { view } = setup('above\n$$\nx\n$$\nbelow')
  const line = () =>
    view.state.doc.lineAt(view.state.selection.main.head).number

  putCaret(view, 'above')
  press(view, 'ArrowDown')
  expect(line()).toBe(2)

  putCaret(view, 'below')
  press(view, 'ArrowUp')
  expect(line()).toBe(4)
})

test('selecting the whole note keeps it rendered', async () => {
  const { view } = setup('# Plan\n\n**bold** and more')
  view.focus()
  view.dispatch({ selection: { anchor: 0, head: view.state.doc.length } })
  await vi.waitFor(() => expect(view.hasFocus).toBe(true), { interval: 1 })
  expect(shown(view)).toMatch(/^Plan\s+bold and more$/)
})

function type(view: EditorView, text: string) {
  for (const char of text) {
    const { from, to } = view.state.selection.main
    const insert = () =>
      view.state.update({
        changes: { from, to, insert: char },
        selection: { anchor: from + char.length },
      })
    const handled = view.state
      .facet(EditorView.inputHandler)
      .some((handler) => handler(view, from, to, char, insert))
    if (!handled) view.dispatch(insert())
  }
}

test.each(['```', '$$'])(
  'opening a block with %s does not swallow the text below it',
  (marker) => {
    const { view } = setup('\n\n**after**')
    view.focus()
    type(view, marker)
    expect(view.state.doc.toString()).toBe(`${marker}\n${marker}\n\n**after**`)
    expect(shown(view)).toMatch(/(^|\n)after$/)

    type(view, '\nx\n' + marker)
    expect(view.state.doc.toString()).toBe(
      `${marker}\nx\n${marker}\n\n**after**`,
    )
  },
)

test('deleting an opening mark takes its empty pair with it', () => {
  const { view } = setup('\n\n**after**')
  view.focus()
  type(view, '```')
  press(view, 'Backspace')
  expect(view.state.doc.toString()).toBe('``\n\n**after**')
})

const TABLE = '| Hut | Beds |\n| --- | --- |\n| [[a\\|b]] | 350 |'
const drawTable = async () =>
  '<table><thead><tr><th>Hut</th><th>Beds</th></tr></thead><tbody><tr><td><a class="wiki-link" data-link-id="packing">b</a></td><td>350</td></tr></tbody></table>'

test('clicking a table cell puts the caret at the end of that cell', async () => {
  const { view, render } = setup('')
  render.mockImplementation(drawTable)
  view.dispatch({ changes: { from: 0, insert: `intro\n\n${TABLE}\n` } })
  const cells = () => view.dom.querySelectorAll('td')
  await vi.waitFor(() => expect(cells()).toHaveLength(2), { interval: 1 })
  click(cells()[1]!)
  const { head } = view.state.selection.main
  expect(view.state.sliceDoc(head - 3, head)).toBe('350')
  await vi.waitFor(() => expect(cells()).toHaveLength(0), { interval: 1 })
})

test('a link inside a drawn table is left to the page, and does not reveal the table', async () => {
  const { view, render } = setup('')
  render.mockImplementation(drawTable)
  view.dispatch({ changes: { from: 0, insert: `intro\n\n${TABLE}\n` } })
  const link = () => view.dom.querySelector('td a')
  await vi.waitFor(() => expect(link()).not.toBeNull(), { interval: 1 })
  click(link()!)
  expect(view.state.selection.main.head).toBe(0)
  expect(link()).not.toBeNull()
})

test('an image stays in view while its source is edited', async () => {
  const { view, render } = setup('intro\n\n![Hut](hut.png)\n\nend')
  render.mockImplementation(async () => '<p><img alt="Hut"></p>')
  putCaret(view, 'Hut')
  await vi.waitFor(() => expect(shown(view)).toContain('![Hut](hut.png)'), {
    interval: 1,
  })
  expect(view.dom.querySelector('.cm-live-block')).not.toBeNull()
})

test('clicking an embed picks all of it, so one Backspace deletes it', async () => {
  const { view } = setup('Before\n\n![[note]]\n\nAfter')
  await vi.waitFor(() => expect(shown(view)).toContain('drawn'), {
    interval: 1,
  })
  click(view.dom.querySelector('.cm-live-block')!)
  const { from, to } = view.state.selection.main
  expect(view.state.sliceDoc(from, to)).toBe('![[note]]')

  press(view, 'Backspace')
  expect(view.state.doc.toString()).toBe('Before\n\n\n\nAfter')
})

test.each([
  ['Backspace', 'After'],
  ['Delete', '\n![[note]]'],
])('%s beside an embed picks it before deleting it', (key, caret) => {
  const { view } = setup('Before\n![[note]]\nAfter')
  putCaret(view, caret)

  press(view, key)
  expect(view.state.doc.toString()).toBe('Before\n![[note]]\nAfter')
  press(view, key)
  expect(view.state.doc.toString()).toBe('Before\n\nAfter')
})

test.each([
  ['ArrowDown', 'Before'],
  ['ArrowUp', 'After'],
])(
  '%s onto a video shows its source, which can be deleted as text',
  async (key, beside) => {
    const { view } = setup('Before\n![[clip.mp4]]\nAfter')
    putCaret(view, beside)

    press(view, key)
    const source = () =>
      [...view.dom.querySelectorAll('.cm-line')].map((line) => line.textContent)
    await vi.waitFor(() => expect(source()).toContain('![[clip.mp4]]'), {
      interval: 1,
    })
    expect(view.dom.querySelector('.cm-live-block')).not.toBeNull()

    press(view, 'End')
    press(view, 'Backspace')
    expect(view.state.doc.toString()).toBe('Before\n![[clip.mp4]\nAfter')
  },
)

test('an embed can keep its source above it for as long as the note is editable', () => {
  const { view } = setup('Before\n![[note]]\nAfter', {
    embedSource: 'editable',
  })
  const parts = () =>
    [...view.contentDOM.children].map((el) =>
      el.matches('.cm-live-block') ? 'embed' : el.textContent,
    )
  const both = ['Before', '![[note]]', 'embed', 'After']
  expect(parts()).toEqual(both)

  click(view.dom.querySelector('.cm-live-block')!)
  expect(view.state.selection.main.empty).toBe(false)
  expect(parts()).toEqual(both)

  view.dispatch({ effects: createReadOnlyReconfigureEffects(true) })
  expect(parts()).toEqual(['Before', 'embed', 'After'])
  view.dispatch({ effects: createReadOnlyReconfigureEffects(false) })
  expect(parts()).toEqual(both)
})

test('an embed keeps its source in place while a format holds the note read-only', () => {
  const { view } = setup('![[note]]\n\nAfter', { embedSource: 'editable' })
  view.dispatch({
    effects: StateEffect.appendConfig.of(EditorState.readOnly.of(true)),
  })
  expect(shown(view)).toContain('![[note]]')
})

test('a second click on an embed shows its source to edit', async () => {
  const { view } = setup('![[note]]\n\nAfter')
  const embed = () => view.dom.querySelector('.cm-live-block')!
  click(embed())
  expect(shown(view)).not.toContain('![[note]]')
  click(embed())
  await vi.waitFor(() => expect(shown(view)).toContain('![[note]]'), {
    interval: 1,
  })
})

test.each(['Backspace', 'Delete'])(
  'a click on a player keeps it playing, and %s then deletes it',
  async (key) => {
    const { view } = setup('Before\n\n![[clip.mp4]]\n\nAfter')
    await vi.waitFor(() => expect(shown(view)).toContain('drawn'), {
      interval: 1,
    })
    const embed = view.dom.querySelector('.cm-live-block')!
    const play = document.createElement('button')
    const onPlay = vi.fn()
    play.addEventListener('click', onPlay)
    embed.append(play)

    play.focus()
    click(play)
    expect(onPlay).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(play)
    expect(play.isConnected).toBe(true)

    play.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    )
    expect(view.state.doc.toString()).toBe('Before\n\n\n\nAfter')
    undo(view)
    expect(view.state.doc.toString()).toContain('![[clip.mp4]]')
  },
)

test('Backspace deletes a clicked player whose button went away, until a click elsewhere', async () => {
  const { view } = setup('![[clip.mp4]]\n\nAfter')
  await vi.waitFor(() => expect(shown(view)).toContain('drawn'), {
    interval: 1,
  })
  const embed = view.dom.querySelector('.cm-live-block')!
  const backspace = () =>
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }),
    )
  function playAndHide() {
    const play = document.createElement('button')
    embed.append(play)
    play.focus()
    click(play)
    play.remove()
    expect(document.activeElement).toBe(document.body)
  }

  playAndHide()
  document.body.dispatchEvent(new PointerEvent('pointerdown'))
  backspace()
  expect(view.state.doc.toString()).toContain('![[clip.mp4]]')

  playAndHide()
  backspace()
  expect(view.state.doc.toString()).toBe('\n\nAfter')
})

test('Backspace in a search field inside an embed edits the field', () => {
  const { view } = setup('![[book.pdf]]')
  const field = document.createElement('input')
  view.dom.querySelector('.cm-live-block')!.append(field)
  click(field)
  field.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }),
  )
  expect(view.state.doc.toString()).toBe('![[book.pdf]]')
})

test('a read-only note does not let an embed be picked', () => {
  const { view } = setup('![[note]]', { readOnly: true })
  click(view.dom.querySelector('.cm-live-block')!)
  expect(view.state.selection.main.empty).toBe(true)
})

test('an HTML element that spans blank lines is drawn as one block', async () => {
  const html =
    '<details>\n<summary>More</summary>\n\nHidden **text**\n\n</details>'
  const { view, render } = setup(`${html}\n\nafter`)
  await vi.waitFor(() => expect(render).toHaveBeenCalledWith(html), {
    interval: 1,
  })
  expect(view.dom.querySelectorAll('.cm-live-block')).toHaveLength(1)
})

test('an HTML element that never closes stays as source', () => {
  const { view } = setup('<div>\n\ntext')
  expect(shown(view)).toContain('<div>')
})

test('a tag opens, a heading in a wikilink does not count as one, and emoji names are drawn', () => {
  const { view, openLink } = setup('[[plan#later]] #later :tada:')
  expect(shown(view)).toMatch(/ #later 🎉$/)
  const links = view.dom.querySelectorAll('.cm-live-link')
  expect(links).toHaveLength(2)
  click(links[1]!)
  expect(openLink).toHaveBeenCalledWith('#later', expect.anything())
})

test('a long note keeps its drawn blocks while typing and finds new ones after a pause', async () => {
  const { view } = setup(`${'word '.repeat(5000)}\n\n$$\na\n$$\n`)
  view.dispatch({
    changes: { from: 0, insert: '$$\nb\n$$\n\n' },
    selection: { anchor: 20 },
  })
  await vi.waitFor(
    () => expect(view.dom.querySelector('.cm-live-block')).not.toBeNull(),
    { interval: 5 },
  )
})

test('a wikilink takes the class its app gives it, and changes when the app does', () => {
  const { view } = setup('intro [[plan]] and [[gone]]')
  const broken = () =>
    [...view.dom.querySelectorAll('.cm-live-broken')].map(
      (el) => el.textContent,
    )
  const classes = new Compartment()
  const missing = (name: string) =>
    wikilinkClass.of((target) => (target === name ? 'cm-live-broken' : null))

  view.dispatch({
    effects: StateEffect.appendConfig.of(classes.of(missing('gone'))),
  })
  expect(broken()).toEqual(['gone'])

  view.dispatch({ effects: classes.reconfigure(missing('plan')) })
  expect(broken()).toEqual(['plan'])
})

test('a link in angle brackets hides them until the caret enters', async () => {
  const { view } = setup('intro <https://example.org>')
  expect(shown(view)).toBe('intro https://example.org')

  putCaret(view, 'example')
  await vi.waitFor(
    () => expect(shown(view)).toBe('intro <https://example.org>'),
    { interval: 1 },
  )
})

test('an editor that opened as plain source can turn the live view on, off and on again', () => {
  const parent = document.createElement('div')
  document.body.appendChild(parent)
  const live = new Compartment()
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: 'intro\n\n$$\nx\n$$',
      extensions: live.of([]),
    }),
  })
  views.push(view)
  const drawn = () => view.dom.querySelectorAll('.cm-live-block').length
  const show = (on: boolean) =>
    view.dispatch({
      effects: live.reconfigure(
        on
          ? liveView({ draw: drawHtml(async (text) => text), openLink() {} })
          : [],
      ),
    })

  show(true)
  expect(drawn()).toBe(1)
  show(false)
  expect(drawn()).toBe(0)
  show(true)
  expect(drawn()).toBe(1)
})

const drawnSources = (render: ReturnType<typeof setup>['render']) =>
  render.mock.calls.map(([source]) => source)

test('math, tables and diagrams inside lists and quotes are drawn', () => {
  const { view, render } = setup(
    [
      '1. Step',
      '',
      '   $$',
      '   x',
      '   $$',
      '',
      '   ```mermaid',
      '   graph',
      '   ```',
      '',
      '> Quote',
      '>',
      '> | a | b |',
      '> | --- | --- |',
      '> | 1 | 2 |',
      '',
      'end',
    ].join('\n'),
  )
  expect(drawnSources(render)).toEqual([
    '$$\nx\n$$',
    '```mermaid\ngraph\n```',
    '> | a | b |\n> | --- | --- |\n> | 1 | 2 |',
  ])
  expect(shown(view)).toContain('Quote')
  expect(shown(view)).toContain('end')
})

test('a table that starts on its list marker stays as source, so the marker is not lost', () => {
  const { view } = setup('- | a |\n  | --- |\n  | 1 |')
  expect(view.dom.querySelector('.cm-live-block')).toBeNull()
})

test('clicking a cell of a quoted table puts the caret in that cell', async () => {
  const { view, render } = setup('')
  render.mockImplementation(drawTable)
  const quoted = TABLE.replace(/^/gm, '> ')
  view.dispatch({ changes: { from: 0, insert: `intro\n\n${quoted}\n` } })
  const cells = () => view.dom.querySelectorAll('td')
  await vi.waitFor(() => expect(cells()).toHaveLength(2), { interval: 1 })
  click(cells()[1]!)
  const { head } = view.state.selection.main
  expect(view.state.sliceDoc(head - 3, head)).toBe('350')
})

test('a reference link opens with its definition, wherever that stands', () => {
  const { view, openLink } = setup(
    'See [the spec][S], [s] and [gone][x]\n\n[s]: https://e.com/a',
  )
  expect(shown(view)).toMatch(/^See the spec, s and \[gone\]\[x\]/)
  const [spec, short] = view.dom.querySelectorAll('.cm-live-link')
  click(spec!)
  click(short!)
  expect(openLink.mock.calls.map(([source]) => source)).toEqual([
    '[the spec][S]\n\n[S]: <https://e.com/a>',
    '[s]\n\n[s]: <https://e.com/a>',
  ])
})

test('a drawn table gets the links and footnotes that the note defines elsewhere', () => {
  const { render } = setup(
    'a[^n]\n\n| [t][x] `[^n]` [^n] |\n| --- |\n\n[x]: https://e.com\n[^n]: note',
  )
  expect(drawnSources(render)).toEqual([
    '| [t][x] `[^n]` <sup class="footnote-ref"><a href="#fn1">\\[1\\]</a></sup> |\n| --- |\n\n[x]: <https://e.com>',
  ])
})

test('a footnote shows its number and scrolls to its note, which is not a link', async () => {
  const { view, openLink } = setup(
    `fn[^b] gone[^c]\n${'\nline\n'.repeat(300)}\n[^b]: note`,
  )
  view.scrollDOM.style.height = '200px'
  view.scrollDOM.style.overflow = 'auto'
  expect(view.contentDOM.innerText).toMatch(/^fn\[1\] gone\[\^c\]/)

  click(view.dom.querySelector('.cm-live-footnote')!)
  await vi.waitFor(() => expect(shown(view)).toContain('[^b]: note'), {
    interval: 1,
  })
  expect(view.dom.querySelector('.cm-live-link')).toBeNull()
  expect(openLink).not.toHaveBeenCalled()
  expect(view.state.selection.main.head).toBe(0)
})

test.each(['lineNumber', 'gutter'] as const)(
  'the cursor on a blank line is not clipped when Source has a %s',
  (preference) => {
    const { view } = setup('one\n\ntwo', {
      preferences: { ...defaultEditorPreferences, [preference]: true },
    })
    const cursor = view.coordsAtPos(4)!
    const scroller = view.scrollDOM.getBoundingClientRect()
    expect(cursor.left - scroller.left).toBe(16)
  },
)

const SHEET = `---
title: "Trip plan"
date: 2026-11-26
done: false
source: https://www.example.com/a
tags: [travel, food]
people:
  - Ann
  - Bo
place:
  city: Kyoto
---

Body`

const lineOf = (view: EditorView, text: string) => {
  const at = view.state.doc.toString().indexOf(text)
  const { node } = view.domAtPos(at)
  const el = node instanceof Element ? node : node.parentElement!
  return el.closest<HTMLElement>('.cm-line')!
}

const rowText = (view: EditorView, text: string) =>
  lineOf(view, text).textContent

const sheetRows = (view: EditorView) => [
  ...view.dom.querySelectorAll('.cm-live-frontmatter'),
]

test('frontmatter reads as a sheet of keys and values', () => {
  const { view } = setup(SHEET)

  expect(rowText(view, 'title')).toBe('titleTrip plan')
  expect(rowText(view, 'date')).toBe('dateNov 26, 2026')
  expect(rowText(view, 'source')).toBe('sourceexample.com/a')
  expect(rowText(view, 'tags')).toBe('tagstravelfood')
  expect(rowText(view, '  - Ann')).toBe('Ann')
  expect(rowText(view, 'city')).toContain('cityKyoto')
  expect(shown(view)).not.toContain('---')
})

test('the caret anywhere in the frontmatter shows all its YAML, and nothing below moves', async () => {
  const { view } = setup(SHEET)
  const top = () => lineOf(view, 'Body').getBoundingClientRect().top
  const before = top()
  const yaml = SHEET.split('\n').slice(0, -2)
  const rows = () => sheetRows(view).map((row) => row.textContent)

  for (const at of ['---', 'title', '  - Ann', '---\n\nBody']) {
    putCaret(view, at)
    await vi.waitFor(() => expect(rows()).toEqual(yaml), { interval: 1 })
    expect(view.dom.querySelector('.cm-live-property-key-line')).toBeNull()
    expect(top()).toBe(before)

    putCaret(view, 'Body')
    expect(rowText(view, 'title')).toBe('titleTrip plan')
    expect(top()).toBe(before)
  }
})

test('a drawn frontmatter row is as tall as its plain YAML', () => {
  const { view } = setup(SHEET)
  const { view: broken } = setup(SHEET.replace('done: false', 'done: ]alse'))
  const height = (of: EditorView) =>
    lineOf(of, 'Body').getBoundingClientRect().top -
    of.contentDOM.getBoundingClientRect().top

  expect(rowText(broken, 'title')).toBe('title: "Trip plan"')
  const heights = (of: EditorView) =>
    sheetRows(of).map((row) => row.getBoundingClientRect().height)
  expect(heights(view)).toEqual(heights(broken))
  expect(height(view)).toBe(height(broken))
})

const brokenRows = (view: EditorView) =>
  [...view.dom.querySelectorAll('.cm-live-frontmatter-broken')].map(
    (row) => row.textContent,
  )

test('a YAML error turns the whole frontmatter red, and fixing it clears that', async () => {
  const wrong = SHEET.replace('done: false', 'done: ]alse')
  const { view } = setup(wrong)
  const yaml = wrong.split('\n').slice(0, -2)
  expect(brokenRows(view)).toEqual(yaml)

  putCaret(view, 'title')
  expect(brokenRows(view)).toEqual(yaml)

  const at = wrong.indexOf(']')
  view.dispatch({ changes: { from: at, to: at + 1, insert: 'f' } })
  await vi.waitFor(() => expect(brokenRows(view)).toEqual([]), { interval: 1 })
})

test('an unclosed frontmatter is red up to its first blank line', () => {
  const { view } = setup('---\ntitle: Trip\ntags: [a]\n\nPack light.')
  expect(brokenRows(view)).toEqual(['---', 'title: Trip', 'tags: [a]'])
})

test('a note that opens with a rule is not a broken frontmatter', () => {
  for (const doc of [
    '---\nPack light.',
    '---\n\nPack: light',
    '---',
    '---\n---\n',
  ])
    expect(brokenRows(setup(doc).view)).toEqual([])
})

test('ticking a frontmatter flag rewrites its value, and a read-only note refuses', () => {
  const { view } = setup(SHEET)
  const box = view.dom.querySelector<HTMLInputElement>('.cm-live-checkbox')!
  expect(box.getAttribute('aria-label')).toBe('done')

  box.click()
  expect(view.state.doc.toString()).toBe(
    SHEET.replace('done: false', 'done: true'),
  )

  const { view: locked } = setup(SHEET, { readOnly: true })
  expect(
    locked.dom.querySelector<HTMLInputElement>('.cm-live-checkbox')!.disabled,
  ).toBe(true)
})

test('ticking a frontmatter flag with the mouse keeps the rows drawn, so it can be ticked back', async () => {
  const { view } = setup(SHEET)
  const box = () =>
    view.dom.querySelector<HTMLInputElement>('.cm-live-checkbox')!

  for (const value of [true, false]) {
    await userEvent.click(box())
    expect(view.state.doc.toString()).toBe(
      SHEET.replace('done: false', `done: ${value}`),
    )
    await new Promise(requestAnimationFrame)
    expect(box().checked).toBe(value)
    expect(rowText(view, 'title')).toBe('titleTrip plan')
  }
})

test('a click on a list item reports the property, a link opens and a key shows the YAML', async () => {
  const { view, openLink, openProperty } = setup(SHEET)
  const find = (text: string) =>
    [...view.dom.querySelectorAll('.cm-live-frontmatter span')].findLast(
      (el) => el.textContent === text,
    )!

  click(find('travel'))
  expect(openProperty).toHaveBeenLastCalledWith('tags', 'travel')
  click(find('Ann'))
  expect(openProperty).toHaveBeenLastCalledWith('people', 'Ann')
  click(find('example.com/a'))
  expect(openLink.mock.calls[0]![0]).toBe('https://www.example.com/a')

  click(find('city'))
  await vi.waitFor(() => expect(rowText(view, 'city')).toBe('  city: Kyoto'), {
    interval: 1,
  })
  expect(openProperty).toHaveBeenCalledTimes(2)
  expect(openLink).toHaveBeenCalledTimes(1)
})

test('the app can word a frontmatter date', () => {
  const { view } = setup(SHEET, { formatDate: (written) => `on ${written}` })

  expect(rowText(view, 'date')).toBe('dateon 2026-11-26')
})

test('comments, block text and values over several lines stay as written', () => {
  const { view } = setup(
    '---\n# note\ntext: |\n  one\n  two\nlong: a\n  b\nkept: "a\\tb"\n---\n\nBody',
  )

  expect(rowText(view, '# note')).toBe('# note')
  expect(rowText(view, '  one')).toBe('  one')
  expect(rowText(view, 'long')).toBe('longa')
  expect(rowText(view, 'kept')).toBe('kept"a\\tb"')
})

test('a heading right below the frontmatter is not drawn as frontmatter', () => {
  const { view } = setup('---\na: 1\n---\n# Title')

  expect(lineOf(view, '# Title').className).toContain('cm-live-h1')
  expect(lineOf(view, '# Title').className).not.toContain('frontmatter')
})

const TALL_TABLE = [
  '| Name | Notes |',
  '| --- | --- |',
  ...Array.from({ length: 12 }, (_, i) => `| row${i} | ${'long '.repeat(60)}|`),
].join('\n')
const FILLER = Array.from({ length: 30 }, (_, i) => `filler ${i}`).join('\n\n')

async function setupScrolled(scroller: 'editor' | 'page', slow = false) {
  const { view } = setup(
    `${FILLER}\n\n${TALL_TABLE}\n\nafter the table\n\n${FILLER}`,
    {
      render: async () => {
        if (slow) await new Promise(requestAnimationFrame)
        return `<table>${Array.from({ length: 13 }, (_, i) => `<tr style="height:60px"><td>${i ? `row${i - 1}` : 'Name'}</td><td>notes</td></tr>`).join('')}</table>`
      },
    },
  )
  const parent = view.dom.parentElement!
  parent.style.height = '500px'
  if (scroller === 'page') {
    parent.style.overflowY = 'auto'
    view.dom.style.height = 'auto'
  } else {
    view.dom.style.height = '100%'
  }
  const scrolls = scroller === 'page' ? parent : view.scrollDOM
  return { view, scrolls }
}

function middleOf(view: EditorView, text: string) {
  const walker = document.createTreeWalker(view.contentDOM, 4)
  while (walker.nextNode()) {
    const at = walker.currentNode.textContent!.indexOf(text)
    if (at < 0) continue
    const range = document.createRange()
    range.setStart(walker.currentNode, at)
    range.setEnd(walker.currentNode, at + text.length)
    const { top, bottom } = range.getBoundingClientRect()
    return (top + bottom) / 2
  }
  return null
}

const frame = () => new Promise(requestAnimationFrame)

async function bringTo(
  { view, scrolls }: Awaited<ReturnType<typeof setupScrolled>>,
  text: string,
  y: number,
) {
  const pos = view.state.doc.toString().indexOf(text)
  view.dispatch({ effects: EditorView.scrollIntoView(pos, { y: 'center' }) })
  await vi.waitFor(() => expect(middleOf(view, text)).not.toBeNull(), {
    interval: 1,
  })
  for (let i = 0; i < 4; i++) {
    scrolls.scrollTop +=
      middleOf(view, text)! - scrolls.getBoundingClientRect().top - y
    await frame()
  }
  return middleOf(view, text)!
}

test.each(['editor', 'page'] as const)(
  'a clicked table row stays under the pointer when its source appears and the %s scrolls',
  async (scroller) => {
    const note = await setupScrolled(scroller)
    const { view } = note
    const y = await bringTo(note, 'row8', 200)
    const cell = [...view.dom.querySelectorAll('td')].find(
      (td) => td.textContent === 'row8',
    )!
    click(cell)
    await vi.waitFor(() => expect(shown(view)).toContain('| row8'), {
      interval: 1,
    })
    for (let i = 0; i < 4; i++) await frame()
    expect(Math.abs(middleOf(view, 'row8')! - y)).toBeLessThan(2)
  },
)

test.each([
  ['editor', false],
  ['page', false],
  ['editor', true],
] as const)(
  'text below an open table stays put when the caret leaves the table (%s scrolls, drawn late: %s)',
  async (scroller, slow) => {
    const note = await setupScrolled(scroller, slow)
    const { view } = note
    putCaret(view, 'row8')
    await vi.waitFor(() => expect(shown(view)).toContain('| row8'), {
      interval: 1,
    })
    const y = await bringTo(note, 'after the table', 200)
    putCaret(view, 'after the table')
    await vi.waitFor(() => expect(shown(view)).not.toContain('| row8'), {
      interval: 1,
    })
    for (let i = 0; i < 4; i++) await frame()
    expect(Math.abs(middleOf(view, 'after the table')! - y)).toBeLessThan(2)
  },
)

test('moving the caret from code to a table out of sight does not scroll there', async () => {
  const { view, scrolls } = await setupScrolled('editor')
  view.focus()
  putCaret(view, 'row8')
  for (let i = 0; i < 4; i++) await frame()
  expect(scrolls.scrollTop).toBe(0)
})

test('drawHtml reuses cached output across toggles until redrawLiveView bumps the round', async () => {
  const { view, render } = setup('above\n\n$$\nx\n$$\n\nbelow')
  await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(1), {
    interval: 1,
  })

  putCaret(view, 'x')
  await vi.waitFor(
    () => expect(view.dom.querySelector('.cm-live-block')).toBeNull(),
    { interval: 1 },
  )
  putCaret(view, 'below')
  await vi.waitFor(
    () => expect(view.dom.querySelector('.cm-live-block')).not.toBeNull(),
    { interval: 1 },
  )
  expect(render).toHaveBeenCalledTimes(1)

  view.dispatch({ effects: redrawLiveView.of(null) })
  await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2), {
    interval: 1,
  })
})

test('drawHtml deduplicates concurrent renders of identical math', async () => {
  const { render } = setup('$a + b$ and $a + b$')
  await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(1), {
    interval: 1,
  })
})

test('typing plain prose shifts blocks below without dropping or re-rendering them', async () => {
  const { view, render } = setup('hello world\n\n$$\nx\n$$\n\nafter')
  await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(1), {
    interval: 1,
  })
  const blockEl = view.dom.querySelector('.cm-live-block')
  expect(blockEl).not.toBeNull()

  view.dispatch({ changes: { from: 5, insert: ' there' } })
  expect(view.dom.querySelector('.cm-live-block')).toBe(blockEl)
  expect(render).toHaveBeenCalledTimes(1)
})

test('an undo that moves the caret out of a block draws the block again', async () => {
  const { view } = setup('hello world\n\n$$\nx\n$$\n\nafter')
  view.focus()
  view.dispatch({
    changes: { from: 5, insert: ' there' },
    selection: { anchor: 11 },
    userEvent: 'input',
  })
  putCaret(view, 'x')
  await vi.waitFor(
    () => expect(view.dom.querySelector('.cm-live-block')).toBeNull(),
    { interval: 1 },
  )

  undo(view)
  expect(view.state.doc.line(1).text).toBe('hello world')
  expect(view.dom.querySelector('.cm-live-block')).not.toBeNull()
})

test('outdenting prose that held a list item open reads the blocks below again', async () => {
  const { view } = setup(
    '1.  item\n\n    prose\n\n    | a |\n    | - |\n    | b |\n\nafter',
  )
  expect(view.dom.querySelector('.cm-live-block')).not.toBeNull()

  const { from } = view.state.doc.line(3)
  view.dispatch({ changes: { from, to: from + 4 } })
  await vi.waitFor(
    () => expect(view.dom.querySelector('.cm-live-block')).toBeNull(),
    { interval: 1 },
  )
})

test('editing a link definition wrapped onto its own line redraws the table that uses it', async () => {
  const { view, render } = setup(
    '| [a][ref] |\n| - |\n| b |\n\n[ref]:\nfirst\n\nafter',
  )
  await vi.waitFor(
    () => expect(render.mock.lastCall?.[0]).toContain('<first>'),
    { interval: 1 },
  )

  const { from, to } = view.state.doc.line(6)
  view.dispatch({ changes: { from, to, insert: 'second' } })
  await vi.waitFor(
    () => expect(render.mock.lastCall?.[0]).toContain('<second>'),
    { interval: 1 },
  )
})
