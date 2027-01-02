export type Property = {
  name: string
  params: Record<string, string>
  value: string
}

export type Component = {
  name: string
  properties: Property[]
  children: Component[]
}

const NAME_RE = /^([a-z0-9-]+)(?=[;:])/i
const PARAM_RE =
  /;([a-z0-9-]+)=((?:"[^"]*"|[^";:,])*(?:,(?:"[^"]*"|[^";:,])*)*)/iy

function unfold(text: string): string[] {
  const lines: string[] = []
  for (const line of text.replace(/^\uFEFF/, '').split(/\r\n?|\n/)) {
    if (/^[ \t]/.test(line) && lines.length)
      lines.push(lines.pop() + line.slice(1))
    else if (NAME_RE.test(line) || !lines.length) lines.push(line)
    else if (line.trim()) lines.push(`${lines.pop()}\\n${line}`)
  }
  return lines
}

function readProperty(line: string): Property | null {
  const name = NAME_RE.exec(line)?.[1]
  if (!name) return null
  const params: Record<string, string> = {}
  let at = name.length
  for (;;) {
    PARAM_RE.lastIndex = at
    const param = PARAM_RE.exec(line)
    if (!param) break
    params[param[1]!.toUpperCase()] = param[2]!.replaceAll('"', '')
    at = PARAM_RE.lastIndex
  }
  if (line[at] !== ':') at = line.indexOf(':', at)
  if (at < 0) return null
  return { name: name.toUpperCase(), params, value: line.slice(at + 1) }
}

export function readComponents(text: string): Component {
  const root: Component = { name: '', properties: [], children: [] }
  const open = [root]
  for (const line of unfold(text)) {
    const property = readProperty(line)
    if (!property) continue
    const name = property.value.trim().toUpperCase()
    if (property.name === 'BEGIN') {
      if (name === 'VEVENT')
        while (open.at(-1)!.name === 'VEVENT' || open.at(-1)!.name === 'VALARM')
          open.pop()
      const component = { name, properties: [], children: [] }
      open.at(-1)!.children.push(component)
      open.push(component)
    } else if (property.name === 'END') {
      const at = open.findLastIndex((component) => component.name === name)
      if (at > 0) open.length = at
    } else {
      open.at(-1)!.properties.push(property)
    }
  }
  return root
}

export function readText(value: string): string {
  return value.replace(/\\([\\;,nN])/g, (_, escaped: string) =>
    escaped.toLowerCase() === 'n' ? '\n' : escaped,
  )
}
