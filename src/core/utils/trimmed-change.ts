export function trimmedChange(before: string, after: string, at: number) {
  const shorter = Math.min(before.length, after.length)
  let start = 0
  while (start < shorter && before[start] === after[start]) start++
  let end = 0
  while (end < shorter - start && before.at(-1 - end) === after.at(-1 - end))
    end++
  return {
    from: at + start,
    to: at + before.length - end,
    insert: after.slice(start, after.length - end),
  }
}
