import { afterEach, describe, expect, test } from 'vitest'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { createMarkdownSetup } from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'
import {
  cycleHeading,
  indentLines,
  insertCodeBlock,
  insertDivider,
  toggleBlock,
  toggleInline,
  toggleQuote,
  type BlockStyle,
  type InlineStyle,
} from '@memomori-app/shade/markdown/lib/codemirror/format-markdown'

const views: EditorView[] = []

afterEach(() => {
  for (const view of views.splice(0)) view.destroy()
})

function run(marked: string, command: (view: EditorView) => void) {
  const anchor = marked.indexOf('|')
  const doc = marked.replaceAll('|', '')
  const second = marked.indexOf('|', anchor + 1)
  const view = new EditorView({
    state: EditorState.create({
      doc,
      selection: { anchor, head: second < 0 ? anchor : second - 1 },
      extensions: createMarkdownSetup(),
    }),
  })
  views.push(view)
  command(view)
  const { from, to } = view.state.selection.main
  const text = view.state.doc.toString()
  return from === to
    ? `${text.slice(0, from)}|${text.slice(from)}`
    : `${text.slice(0, from)}|${text.slice(from, to)}|${text.slice(to)}`
}

describe('toggleInline', () => {
  test.each<[InlineStyle, string]>([
    ['bold', 'a **|word|** b'],
    ['italic', 'a *|word|* b'],
    ['strikethrough', 'a ~~|word|~~ b'],
    ['highlight', 'a ==|word|== b'],
    ['code', 'a `|word|` b'],
  ])('%s goes on around the selection and comes off again', (style, marked) => {
    const toggle = (view: EditorView) => toggleInline(view, style)
    expect(run('a |word| b', toggle)).toBe(marked)
    expect(run(marked, toggle)).toBe('a |word| b')
  })

  test.each<[string, InlineStyle, string, string]>([
    [
      'a caret inside bold text removes the marks',
      'bold',
      'a **wo|rd**',
      'a wo|rd',
    ],
    ['a caret in plain text gets a pair', 'bold', 'a |', 'a **|**'],
    ['an empty pair goes away', 'bold', 'a **|**', 'a |'],
    ['an empty bold pair is not italic', 'italic', 'a **|** b', 'a ***|*** b'],
    [
      'italic inside bold keeps the bold',
      'italic',
      '**a |b| c**',
      '**a *|b|* c**',
    ],
    ['spaces at the ends stay outside', 'bold', 'a| word |b', 'a| **word** |b'],
    ['selected marks come off too', 'bold', '|**word**|', '|word|'],
  ])('%s', (_, style, before, after) => {
    expect(run(before, (view) => toggleInline(view, style))).toBe(after)
  })

  test('each selected line gets its own marks, after its list marker', () => {
    expect(run('|- one\n\n- [ ] two|', (v) => toggleInline(v, 'bold'))).toBe(
      '|- **one**\n\n- [ ] **two|**',
    )
  })
})

describe('toggleBlock', () => {
  test.each<[string, BlockStyle, string, string]>([
    ['a heading goes on', 'heading2', 'Pl|an', '## Pl|an'],
    ['the same heading comes off', 'heading2', '## Pl|an', 'Pl|an'],
    ['another level replaces it', 'heading1', '### Pl|an', '# Pl|an'],
    ['a bullet becomes a task', 'taskList', '- mi|lk', '- [ ] mi|lk'],
    ['a task is not a bullet', 'bulletList', '- [x] mi|lk', '- mi|lk'],
    ['a list stays inside its quote', 'bulletList', '> mi|lk', '> - mi|lk'],
    ['an empty line puts the caret after the marker', 'bulletList', '|', '- |'],
    [
      'lines are numbered past blank ones',
      'numberedList',
      '|a\n\nb|',
      '1. |a\n\n2. b|',
    ],
    [
      'a line the selection only touches is left alone',
      'bulletList',
      '|a\n|b',
      '- |a\n|b',
    ],
  ])('%s', (_, style, before, after) => {
    expect(run(before, (view) => toggleBlock(view, style))).toBe(after)
  })
})

test('a heading steps down three levels, then turns back into text', () => {
  expect(run('mi|lk', cycleHeading)).toBe('# mi|lk')
  expect(run('# mi|lk', cycleHeading)).toBe('## mi|lk')
  expect(run('## mi|lk', cycleHeading)).toBe('### mi|lk')
  expect(run('### mi|lk', cycleHeading)).toBe('mi|lk')
  expect(run('- mi|lk', cycleHeading)).toBe('# mi|lk')
})

test('an indented item lands under the text of the one above', () => {
  expect(run('- a\n- b|', indentLines)).toBe('- a\n  - b|')
  expect(run('1. a\n2. b|', indentLines)).toBe('1. a\n   2. b|')
  expect(run('10. a\n11. b|', indentLines)).toBe('10. a\n    11. b|')
  expect(run('> - a\n> - b|', indentLines)).toBe('> - a\n>   - b|')
})

test('a quote covers blank lines, so it stays one quote', () => {
  expect(run('|a\n\nb|', toggleQuote)).toBe('> |a\n> \n> b|')
  expect(run('|> a\n> \n> b|', toggleQuote)).toBe('|a\n\nb|')
})

describe('insertCodeBlock', () => {
  test('puts the caret inside an empty block', () => {
    expect(run('|', insertCodeBlock)).toBe('```\n|\n```')
    expect(run('te|xt', insertCodeBlock)).toBe('text\n```\n|\n```')
  })

  test('fences the selected lines, with a longer fence around a fence', () => {
    expect(run('|a\nb|', insertCodeBlock)).toBe('```\n|a\nb|\n```')
    expect(run('|```\na\n```|', insertCodeBlock)).toBe(
      '````\n|```\na\n```|\n````',
    )
  })
})

test('a divider keeps a blank line above it, or the text would become a heading', () => {
  expect(run('te|xt', insertDivider)).toBe('text\n\n---\n|')
  expect(run('text\n|', insertDivider)).toBe('text\n\n---\n|')
  expect(run('text\n\n|', insertDivider)).toBe('text\n\n---\n|')
})
