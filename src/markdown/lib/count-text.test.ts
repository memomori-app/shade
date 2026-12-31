import { expect, test } from 'vitest'
import { ensureSyntaxTree } from '@codemirror/language'
import { EditorState } from '@codemirror/state'
import { noteLanguage } from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'
import {
  countMarkdown,
  countText,
} from '@memomori-app/shade/markdown/lib/count-text'

function count(doc: string, selected?: string) {
  const state = EditorState.create({ doc, extensions: noteLanguage })
  const tree = ensureSyntaxTree(state, doc.length, 5000)!
  const from = doc.indexOf(selected ?? '')
  const { words, sentences } = countMarkdown(
    state,
    tree,
    selected ? [{ from, to: from + selected.length }] : undefined,
  )
  return [words, sentences]
}

test.each([
  ['', 0, 0],
  ['One two. Three!', 3, 2],
  ['don’t re-read it', 3, 1],
  ['1,073 words at 23:00', 5, 1],
  ['안녕하세요 세계', 2, 1],
  ['今日は東京に行く。明日は休む。', 8, 2],
  ['Mount富士 trip', 3, 1],
])('counts %j as %i words and %i sentences', (text, words, sentences) => {
  expect(countText(text)).toEqual({ words, sentences })
})

test.each([
  ['frontmatter', '---\ntitle: Fuji\ntags: [a]\n---\n\nHello there.', 2, 1],
  ['code blocks', 'Run this.\n\n```js\nlet a = 1\n```\n', 2, 1],
  ['embeds and images', 'Look. ![[map.png|300]] ![a cat](cat.png)', 1, 1],
  [
    'link addresses',
    'See [the map](https://a.b/c) and [[notes/plan|plan]].',
    5,
    1,
  ],
  ['comments and tags', 'One <b>two</b>\n\n<!-- three four -->', 2, 1],
  ['container and callout marks', '::: grid\n\n> [!note] Read me\n\n:::', 2, 1],
])('leaves out %s', (_, doc, words, sentences) => {
  expect(count(doc)).toEqual([words, sentences])
})

test('counts a link by the words it shows', () => {
  expect(count('See [[notes/plan]] and [[plan.md]].')).toEqual([4, 1])
  expect(count('Type `![[map]]` here.')).toEqual([3, 2])
})

test('a word with a mark inside is one word', () => {
  expect(count('un**believ**able')).toEqual([1, 1])
})

test('a line break inside a paragraph does not end a sentence', () => {
  expect(count('We left at dawn\nwith two maps.')).toEqual([7, 1])
  expect(count('> We left at dawn\n> with two maps.')).toEqual([7, 1])
})

test('a heading, a list item and a table row each end a sentence', () => {
  expect(count('# Title\n\n- [ ] one\n- two')).toEqual([3, 3])
  expect(count('| a | b |\n| - | - |\n| c | d |')).toEqual([4, 2])
})

test('counts a part of the text', () => {
  const doc = 'One two. Three [four](https://a.b) five.\n\n```\nsix seven\n```'
  expect(count(doc, 'Three [four](https://a.b)')).toEqual([2, 1])
  expect(count(doc, 'six')).toEqual([0, 0])
})
