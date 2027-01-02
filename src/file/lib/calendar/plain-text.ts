const HTML_RE = /<\/?(?:a|b|br|div|em|html|i|li|ol|p|span|strong|u|ul)\b[^>]*>/i
const URL_RE = /https?:\/\/[^\s<>"]+/gi
const TRAILING_RE = /[.,;:!?)\]'’”]+$/

export function plainText(written: string): string {
  if (!HTML_RE.test(written)) return written
  const { body } = new DOMParser().parseFromString(
    written.replaceAll('\n', '<br>'),
    'text/html',
  )
  for (const hidden of body.querySelectorAll('script, style')) hidden.remove()
  for (const link of body.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href')!
    const text = link.textContent.trim()
    if (/^https?:/i.test(href) && text && !text.startsWith('http'))
      link.textContent = `${text} (${href})`
    else if (/^https?:/i.test(href)) link.textContent = href
  }
  for (const item of body.querySelectorAll('li')) item.prepend('• ')
  for (const block of body.querySelectorAll('p, div, li')) block.append('\n')
  for (const br of body.querySelectorAll('br')) br.replaceWith('\n')
  return body.textContent.replace(/\n{3,}/g, '\n\n').trim()
}

export type TextPart = { text: string; href?: string }

export function linkedParts(text: string): TextPart[] {
  const parts: TextPart[] = []
  let at = 0
  for (const match of text.matchAll(URL_RE)) {
    const href = match[0].replace(TRAILING_RE, '')
    if (match.index > at) parts.push({ text: text.slice(at, match.index) })
    parts.push({ text: href, href })
    at = match.index + href.length
  }
  if (at < text.length) parts.push({ text: text.slice(at) })
  return parts
}
