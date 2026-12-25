import { ChangeSet } from '@codemirror/state'
import { diff, type DiffConfig } from '@codemirror/merge'

export function changesBetween(
  from: string,
  to: string,
  config?: DiffConfig,
): ChangeSet {
  const changes = changedBlocks(from, to).flatMap((block) => {
    const before = from.slice(block.fromA, block.toA)
    const after = to.slice(block.fromB, block.toB)
    return diff(before, after, config).map((change) => ({
      from: block.fromA + change.fromA,
      to: block.fromA + change.toA,
      insert: after.slice(change.fromB, change.toB),
    }))
  })
  return ChangeSet.of(changes, from.length)
}

function changedBlocks(from: string, to: string) {
  const a = linesOf(from)
  const b = linesOf(to)
  const blocks = []
  let atA = 0
  let atB = 0
  const last = [a.lines.length, b.lines.length] as const
  for (const [nextA, nextB] of [...sharedLines(a.lines, b.lines), last]) {
    let endA = nextA
    let endB = nextB
    while (atA < endA && atB < endB && a.lines[atA] === b.lines[atB]) {
      atA++
      atB++
    }
    while (
      endA > atA &&
      endB > atB &&
      a.lines[endA - 1] === b.lines[endB - 1]
    ) {
      endA--
      endB--
    }
    if (atA < endA || atB < endB)
      blocks.push({
        fromA: a.starts[atA]!,
        toA: a.starts[endA]!,
        fromB: b.starts[atB]!,
        toB: b.starts[endB]!,
      })
    atA = nextA
    atB = nextB
  }
  return blocks
}

function linesOf(text: string) {
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) ?? []
  const starts = [0]
  for (const line of lines) starts.push(starts.at(-1)! + line.length)
  return { lines, starts }
}

type Pair = { line: number; other: number; before: Pair | undefined }

function sharedLines(a: string[], b: string[]): [number, number][] {
  const once = onlyOnce(b)
  const ends: Pair[] = []
  for (const [text, line] of onlyOnce(a)) {
    const other = once.get(text) ?? -1
    if (line < 0 || other < 0) continue
    let low = 0
    let high = ends.length
    while (low < high) {
      const middle = (low + high) >> 1
      if (ends[middle]!.other < other) low = middle + 1
      else high = middle
    }
    ends[low] = { line, other, before: ends[low - 1] }
  }
  const pairs: [number, number][] = []
  for (let pair = ends.at(-1); pair; pair = pair.before)
    pairs.push([pair.line, pair.other])
  return pairs.reverse()
}

function onlyOnce(lines: string[]) {
  const found = new Map<string, number>()
  lines.forEach((line, at) => found.set(line, found.has(line) ? -1 : at))
  return found
}
