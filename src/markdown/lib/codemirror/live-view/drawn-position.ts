import { caretAt } from '@memomori-app/shade/core/utils/caret-at'

const WORD_RE = /[\p{L}\p{N}_]+/gu

type Point = { x: number; y: number }

function wordAt(text: string, offset: number) {
  let nearest: RegExpExecArray | undefined
  for (const match of text.matchAll(WORD_RE)) {
    if (match.index > offset && nearest) break
    nearest = match
  }
  return nearest
}

const countOf = (text: string, word: string) => text.split(word).length - 1

export function sourceOffset(
  drawn: HTMLElement,
  source: string,
  point: Point,
): number | null {
  const caret = caretAt(point.x, point.y)
  if (!caret || !(caret.node instanceof Text) || !drawn.contains(caret.node))
    return null
  const { data } = caret.node
  const word = wordAt(data, caret.offset)
  if (!word) return null
  let before = countOf(data.slice(0, word.index), word[0])
  const texts = document.createTreeWalker(drawn, NodeFilter.SHOW_TEXT)
  for (let node = texts.nextNode(); node && node !== caret.node; ) {
    before += countOf((node as Text).data, word[0])
    node = texts.nextNode()
  }
  let at = source.indexOf(word[0])
  for (let next = at; before > 0 && next !== -1; before--) {
    next = source.indexOf(word[0], next + 1)
    if (next !== -1) at = next
  }
  if (at === -1) return null
  const within = Math.min(
    Math.max(caret.offset - word.index, 0),
    word[0].length,
  )
  return at + within
}
