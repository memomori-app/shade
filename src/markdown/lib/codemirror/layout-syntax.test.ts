import { expect, test } from 'vitest'
import { ensureSyntaxTree } from '@codemirror/language'
import { EditorState } from '@codemirror/state'
import { createMarkdownSetup } from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'

function nodes(doc: string, name: string) {
  const state = EditorState.create({
    doc,
    extensions: createMarkdownSetup(),
  })
  const found: string[] = []
  ensureSyntaxTree(state, doc.length, 5000)!.iterate({
    enter: (node) => {
      if (node.name === name) found.push(doc.slice(node.from, node.to))
    },
  })
  return found
}

test('a layout line ends the list, table or quote above it', () => {
  const doc =
    '::: grid\n::: col\n- a\n:::\n::: col\n| a |\n| - |\n| b |\n:::\n::: col\n> c\n:::\n:::'
  expect(nodes(doc, 'BulletList')).toEqual(['- a'])
  expect(nodes(doc, 'Table')).toEqual(['| a |\n| - |\n| b |'])
  expect(nodes(doc, 'Blockquote')).toEqual(['> c'])
  expect(nodes(doc, 'LayoutLine')).toHaveLength(8)
})

test('the name and the options of a layout line are told apart', () => {
  const doc = '::: grid col="3"\n::: spoiler open="true"\n:::\n:::'
  expect(nodes(doc, 'LayoutName')).toEqual(['grid', 'spoiler'])
  expect(nodes(doc, 'LayoutOptions')).toEqual(['col="3"', 'open="true"'])
  expect(nodes(doc, 'LayoutMark')).toHaveLength(4)
})

test('other words after colons and layouts in code stay text', () => {
  expect(nodes('::: nothing\n\n```\n::: grid\n```', 'LayoutLine')).toEqual([])
})
