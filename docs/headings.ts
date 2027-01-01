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

export type Section = { id: string; heading: string; text: string }

const plain = (markdown: string) =>
  markdown
    .replaceAll(/^```.*$|^\|[-| ]+\|$/gm, ' ')
    .replaceAll(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replaceAll(/^(- |> |\d+\. )|\*\*|[`|]/gm, '')
    .replaceAll(/\s+/g, ' ')
    .trim()

export function readSections(markdown: string): Section[] {
  const sections: { id: string; heading: string; lines: string[] }[] = [
    { id: '', heading: '', lines: [] },
  ]
  let inCode = false
  for (const line of markdown.replace(/^# .*/, '').split('\n')) {
    if (line.startsWith('```')) inCode = !inCode
    const [heading] = inCode ? [] : readHeadings(line)
    if (heading)
      sections.push({ id: heading.id, heading: heading.text, lines: [] })
    else sections.at(-1)!.lines.push(line)
  }
  return sections.map(({ lines, ...section }) => ({
    ...section,
    text: plain(lines.join('\n')),
  }))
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
