import { afterEach, describe, test, expect, vi } from 'vitest'
import { EditorState, type Extension } from '@codemirror/state'
import { EditorView, runScopeHandlers } from '@codemirror/view'
import {
  ensureSyntaxTree,
  foldable,
  foldedRanges,
  syntaxTree,
  syntaxTreeAvailable,
} from '@codemirror/language'
import {
  createReadOnlyReconfigureEffects,
  foldingCompartment,
  foldingExtension,
  gutterCompartment,
  gutterExtension,
  editorHeightExtension,
  foldDefaultBlocks,
  lineNumbersExtension,
  createExtensions,
  preferenceEffects,
  labelEditor,
} from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { freshDocument } from '@memomori-app/shade/markdown/lib/codemirror/sync-annotation'
import { createCodeExtensions } from '@memomori-app/shade/markdown/lib/codemirror/code-extensions'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import '@replit/codemirror-lang-nix'

const views: EditorView[] = []

function mount(doc: string, extensions: Extension, anchor = 0) {
  const parent = document.createElement('div')
  document.body.appendChild(parent)
  const view = new EditorView({
    parent,
    state: EditorState.create({ doc, selection: { anchor }, extensions }),
  })
  views.push(view)
  return view
}

// The source text of every range foldDefaultBlocks collapsed.
function foldedText(view: EditorView) {
  const out: string[] = []
  foldedRanges(view.state).between(0, view.state.doc.length, (from, to) => {
    out.push(view.state.doc.sliceString(from, to))
  })
  return out
}

const withGutter = { ...defaultEditorPreferences, gutter: true }

function foldDefaults(doc: string) {
  const view = mount(doc, createExtensions(withGutter))
  foldDefaultBlocks(view)
  return foldedText(view)
}

afterEach(() => {
  for (const view of views.splice(0)) view.destroy()
})

describe('createExtensions', () => {
  test('honors the readOnly option at initial mount', () => {
    const parent = document.createElement('div')
    const view = new EditorView({
      parent,
      state: EditorState.create({
        doc: 'published',
        extensions: createExtensions(defaultEditorPreferences, {
          readOnly: true,
        }),
      }),
    })

    expect(view.state.facet(EditorState.readOnly)).toBe(true)
    expect(view.contentDOM.getAttribute('contenteditable')).toBe('false')

    view.destroy()
  })
})

describe('lineNumbersExtension', () => {
  // The gutter renders a hidden spacer element before the real line numbers.
  function gutterNumbers(view: EditorView, lines: number) {
    return [...view.dom.querySelectorAll('.cm-lineNumbers .cm-gutterElement')]
      .map((el) => el.textContent)
      .slice(-lines)
  }

  test('numbers lines absolutely by default', () => {
    const view = mount('a\nb\nc', lineNumbersExtension(true, false), 2)
    expect(gutterNumbers(view, 3)).toEqual(['1', '2', '3'])
  })

  test('relative numbering counts distance from the cursor line', () => {
    // cursor sits on line 3 of five
    const view = mount('a\nb\nc\nd\ne', lineNumbersExtension(true, true), 4)
    expect(gutterNumbers(view, 5)).toEqual(['2', '1', '3', '1', '2'])
  })

  test('the cursor line keeps its absolute number', () => {
    const view = mount('a\nb\nc', lineNumbersExtension(true, true), 0)
    expect(gutterNumbers(view, 3)).toEqual(['1', '1', '2'])
  })

  test('marks the cursor line number active with the fold gutter hidden', () => {
    const view = mount(
      'a\nb\nc',
      createExtensions({
        ...defaultEditorPreferences,
        gutter: false,
        lineNumber: true,
      }),
      2,
    )
    const active = view.dom.querySelectorAll(
      '.cm-lineNumbers .cm-activeLineGutter',
    )
    expect([...active].map((el) => el.textContent)).toEqual(['2'])
  })
})

describe('editorHeightExtension', () => {
  test('hands back one theme instance per mode, so a toggle mints no new stylesheet', () => {
    expect(editorHeightExtension(true)).toBe(editorHeightExtension(true))
    expect(editorHeightExtension(false)).toBe(editorHeightExtension(false))
    expect(editorHeightExtension(true)).not.toBe(editorHeightExtension(false))
  })
})

describe('labelEditor', () => {
  test('names the editable text after the open file, and follows it to the next one', () => {
    const view = mount('body', createCodeExtensions(defaultEditorPreferences))

    view.dispatch({ effects: labelEditor('notes/today.md') })
    expect(view.contentDOM.getAttribute('aria-label')).toBe('notes/today.md')

    view.dispatch({ effects: labelEditor('notes/tomorrow.md') })
    expect(view.contentDOM.getAttribute('aria-label')).toBe('notes/tomorrow.md')
  })
})

describe('createReadOnlyReconfigureEffects', () => {
  test('flips read-only and editability together, both ways', () => {
    const view = mount('body', createExtensions(defaultEditorPreferences))
    expect(view.state.facet(EditorState.readOnly)).toBe(false)

    view.dispatch({ effects: createReadOnlyReconfigureEffects(true) })
    expect(view.state.facet(EditorState.readOnly)).toBe(true)
    expect(view.contentDOM.getAttribute('contenteditable')).toBe('false')

    view.dispatch({ effects: createReadOnlyReconfigureEffects(false) })
    expect(view.state.facet(EditorState.readOnly)).toBe(false)
    expect(view.contentDOM.getAttribute('contenteditable')).toBe('true')
  })
})

// What the fold gutter asks before it draws a chevron, and what folds the block
// again once a reader has opened it.
describe('the frontmatter fold service', () => {
  function foldableFirstLine(doc: string) {
    const view = mount(doc, createExtensions(defaultEditorPreferences))
    const line = view.state.doc.line(1)
    const range = foldable(view.state, line.from, line.to)
    return range && view.state.doc.sliceString(range.from, range.to)
  }

  test('offers the block on the opening fence', () => {
    expect(foldableFirstLine('---\na: 1\n---\nbody')).toBe('\na: 1\n---')
  })
})

describe('foldDefaultBlocks', () => {
  test('leaves unterminated frontmatter alone', () => {
    expect(foldDefaults('---\na: 1\nbody')).toEqual([])
  })

  test('leaves frontmatter open above the body blocks it folds', () => {
    expect(foldDefaults('---\na: 1\n---\n<div>\nx\n</div>')).toEqual([
      '\nx\n</div>',
    ])
  })

  test('folds a multi-line HTML block, matching nested same-name tags', () => {
    expect(foldDefaults('<div>\n<div>a</div>\n</div>\nafter')).toEqual([
      '\n<div>a</div>\n</div>',
    ])
  })

  test('does not fold an element that opens and closes on one line', () => {
    expect(foldDefaults('<p>one line</p>\ntext')).toEqual([])
  })

  test('does not fold a void tag that never closes', () => {
    expect(foldDefaults('<br>\ntext\n<img src="a.png">')).toEqual([])
  })

  test('resumes scanning after a folded HTML block', () => {
    expect(foldDefaults('<div>\na\n</div>\n<div>\nb\n</div>')).toEqual([
      '\na\n</div>',
      '\nb\n</div>',
    ])
  })

  test('folds nothing in a plain document', () => {
    expect(foldDefaults('# Title\n\nsome prose\n')).toEqual([])
    expect(foldDefaults('')).toEqual([])
  })

  // A blank line ends an HTML block, so the scan for the closing tag stops
  // there instead of running to the end of the document.
  test('a blank line ends the block a closing tag could have joined', () => {
    expect(foldDefaults('<div>\n\n</div>\nafter')).toEqual([])
  })

  test('an unclosed tag does not swallow the prose that follows it', () => {
    expect(foldDefaults('<br>\n\nprose\n\n</br>')).toEqual([])
  })
})

describe('horizontal scroll', () => {
  test('the gutters stick flush to the left edge, leaving no gap for text to show through', () => {
    const view = mount(
      `${'x'.repeat(300)}\nshort`,
      createExtensions({ ...withGutter, lineNumber: true }),
    )
    view.dom.parentElement!.style.width = '300px'
    view.scrollDOM.scrollLeft = 100

    const gutters = view.dom.querySelector('.cm-gutters')!
    expect(view.scrollDOM.scrollLeft).toBe(100)
    expect(gutters.getBoundingClientRect().left).toBe(
      view.scrollDOM.getBoundingClientRect().left,
    )
  })
})

test('the number and fold arrow of a wrapped line sit on its first row', () => {
  const view = mount(
    `# ${'word '.repeat(80)}\n\ntext`,
    createExtensions({ ...withGutter, lineNumber: true, lineWrapping: true }),
  )
  view.dom.parentElement!.style.width = '300px'
  view.requestMeasure()
  const line = view.contentDOM.querySelector('.cm-line')!
  const row = view.coordsAtPos(0)!
  expect(line.getBoundingClientRect().height).toBeGreaterThan(100)

  const number = [
    ...view.dom.querySelectorAll('.cm-lineNumbers .cm-gutterElement'),
  ].find((el) => el.textContent === '1' && el.clientHeight > 0)!
  const text = document.createRange()
  text.selectNodeContents(number)
  const arrow = view.dom.querySelector('.cm-foldGutter svg')!
  for (const box of [text, arrow].map((part) => part.getBoundingClientRect()))
    expect(
      Math.abs((box.top + box.bottom) / 2 - (row.top + row.bottom) / 2),
    ).toBeLessThan(5)
})

describe('the gutter preference', () => {
  const frontmatter = '---\na: 1\n---\nbody'
  const htmlBlock = '<div>\nx\n</div>'

  function pressFoldKey(view: EditorView) {
    return runScopeHandlers(
      view,
      new KeyboardEvent('keydown', {
        key: '{',
        keyCode: 219,
        ctrlKey: true,
        shiftKey: true,
      }),
      'editor',
    )
  }

  test('off, the default blocks stay open', () => {
    const view = mount(
      htmlBlock,
      createExtensions({ ...defaultEditorPreferences, gutter: false }),
    )
    foldDefaultBlocks(view)

    expect(foldedText(view)).toEqual([])
  })

  test('turning it off opens what was folded', () => {
    const view = mount(frontmatter, createExtensions(withGutter))
    pressFoldKey(view)
    expect(foldedText(view)).toEqual(['\na: 1\n---'])

    view.dispatch({
      effects: [
        gutterCompartment.reconfigure(gutterExtension(false)),
        foldingCompartment.reconfigure(foldingExtension(false)),
      ],
    })

    expect(foldedText(view)).toEqual([])
  })

  // The fold commands switch folding back on by themselves, so turning it off
  // has to take their shortcuts away too.
  test('off, the fold shortcut neither folds nor turns folding back on', () => {
    const on = mount(frontmatter, createExtensions(withGutter))
    expect(pressFoldKey(on)).toBe(true)
    expect(foldedText(on)).toEqual(['\na: 1\n---'])

    const off = mount(
      frontmatter,
      createExtensions({ ...defaultEditorPreferences, gutter: false }),
    )
    pressFoldKey(off)
    expect(foldedText(off)).toEqual([])
  })
})

describe('the mount-time fold', () => {
  const nextFrames = () =>
    new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    })

  test('folds HTML blocks a frame after mount', async () => {
    const view = mount('<div>\nx\n</div>', createExtensions(withGutter))
    await nextFrames()

    expect(foldedText(view)).toEqual(['\nx\n</div>'])
  })

  test('a view destroyed before the frame fires is never dispatched to', async () => {
    const view = mount('<div>\nx\n</div>', createExtensions(withGutter))
    const dispatch = vi.spyOn(view, 'dispatch')
    view.destroy()

    await nextFrames()

    expect(dispatch).not.toHaveBeenCalled()
  })
})

describe('markdown frontmatter', () => {
  function nodesOnFirstLines(doc: string, upTo: number) {
    const view = mount(doc, createExtensions(defaultEditorPreferences))
    ensureSyntaxTree(view.state, view.state.doc.length, 5000)
    const names: string[] = []
    syntaxTree(view.state).iterate({
      from: 0,
      to: upTo,
      enter: (node) => {
        names.push(node.name)
      },
    })
    return names
  }

  // Plain CommonMark reads `---` as a thematic break and the closing fence as a
  // setext underline for the YAML above it, so the block highlighted as a
  // heading.
  test('a frontmatter block parses as frontmatter, not as a heading', () => {
    const doc = '---\ntitle: Hello\n---\n\n# Real heading\n'
    const names = nodesOnFirstLines(doc, doc.indexOf('# Real'))

    expect(names).toContain('Frontmatter')
    expect(names.some((name) => name.startsWith('SetextHeading'))).toBe(false)
  })

  test('a document without frontmatter still parses its headings', () => {
    const doc = '# Real heading\n\ntext\n'
    expect(nodesOnFirstLines(doc, doc.length)).toContain('ATXHeading1')
  })
})

describe('fenced code', () => {
  test('a nix fence highlights with the Nix grammar the code editor uses', async () => {
    const doc = "```nix\n''indented''\n```\n"
    const view = mount(doc, createExtensions(defaultEditorPreferences))

    await vi.waitFor(() => {
      ensureSyntaxTree(view.state, view.state.doc.length, 5000)
      const inner = syntaxTree(view.state).resolveInner(
        doc.indexOf("''") + 1,
        1,
      )
      expect(inner.name).toBe('IndentedString')
    })
  })
})

test('Shift+Alt+F formats the document', () => {
  const view = mount('-   a', createExtensions(defaultEditorPreferences))
  const event = new KeyboardEvent('keydown', {
    key: 'F',
    code: 'KeyF',
    keyCode: 70,
    shiftKey: true,
    altKey: true,
  })

  expect(runScopeHandlers(view, event, 'editor')).toBe(true)
})

describe('preferenceEffects', () => {
  const shows = (view: EditorView, selector: string) =>
    view.dom.querySelector(selector) !== null

  test('a mounted editor takes on changed preferences and drops them again', () => {
    const view = mount('# One', createExtensions(defaultEditorPreferences))
    expect(shows(view, '.cm-lineNumbers')).toBe(false)

    view.dispatch({
      effects: preferenceEffects({
        ...defaultEditorPreferences,
        gutter: true,
        lineNumber: true,
        lineWrapping: true,
      }),
    })
    expect(shows(view, '.cm-lineNumbers')).toBe(true)
    expect(shows(view, '.cm-foldGutter')).toBe(true)
    expect(shows(view, '.cm-lineWrapping')).toBe(true)

    view.dispatch({ effects: preferenceEffects(defaultEditorPreferences) })
    expect(shows(view, '.cm-lineNumbers')).toBe(false)
    expect(shows(view, '.cm-foldGutter')).toBe(false)
    expect(shows(view, '.cm-lineWrapping')).toBe(false)
  })

  test('folding stays on without its gutter when asked to', () => {
    const doc = '# One\n\ntext\n\n# Two'
    const view = mount(doc, createExtensions(defaultEditorPreferences))
    const fold = () => {
      runScopeHandlers(
        view,
        new KeyboardEvent('keydown', {
          key: '{',
          code: 'BracketLeft',
          keyCode: 219,
          ctrlKey: true,
          shiftKey: true,
        }),
        'editor',
      )
      return foldedRanges(view.state).size
    }
    expect(fold()).toBe(0)

    view.dispatch({
      effects: preferenceEffects(defaultEditorPreferences, { foldable: true }),
    })
    expect(fold()).toBe(1)
    expect(shows(view, '.cm-foldGutter')).toBe(false)
  })
})

test('a long note without HTML blocks is not parsed to the end just to fold them', () => {
  const view = mount(
    'Some *text* to read.\n\n'.repeat(3_000),
    createExtensions(defaultEditorPreferences),
  )

  foldDefaultBlocks(view)

  expect(syntaxTreeAvailable(view.state)).toBe(false)
})

test('a note opened in the same editor starts with its HTML blocks folded', async () => {
  const view = mount('', createExtensions(withGutter))
  await new Promise(requestAnimationFrame)

  view.dispatch({
    changes: { from: 0, insert: '<div>\nx\n</div>' },
    effects: freshDocument.of(null),
  })

  await vi.waitFor(() => expect(foldedText(view)).toEqual(['\nx\n</div>']), {
    interval: 1,
  })
})
