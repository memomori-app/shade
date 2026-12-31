export type Heading = { id: string; text: string; level: number }

export function slug(text: string) {
  return text
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, '-')
    .replaceAll(/^-|-$/g, '')
}

export function readHeadings(source: string): Heading[] {
  const prose = source.replaceAll(/^```[\s\S]*?^```/gm, '')
  return [...prose.matchAll(/^(#{2,3}) (.+)$/gm)].map(([, marks, title]) => {
    const text = title!.replaceAll('`', '').trim()
    return { id: slug(text), text, level: marks!.length }
  })
}

export type Uses = { examples: string[]; props: string[] }

export function readUses(source: string): Uses {
  const find = (pattern: RegExp) => [
    ...new Set([...source.matchAll(pattern)].map(([, name]) => name!)),
  ]
  return {
    examples: find(/<Example\s+name="([^"]+)"/g),
    props: find(/\bfrom="([^"]+)"/g),
  }
}
