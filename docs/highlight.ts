import { renderToHtml } from '@memomori-app/charon/parser'

export async function highlight(source: string, lang: string) {
  const html = await renderToHtml(`~~~~${lang}\n${source.trimEnd()}\n~~~~`)
  return /<code[^>]*>([\s\S]*?)<\/code>/.exec(html)![1]!.trimEnd()
}
