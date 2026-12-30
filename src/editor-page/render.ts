import { fillImagesWith } from '@memomori-app/charon/assets'
import { diagramDrawer } from '@memomori-app/charon/diagrams'
import { renderToHtml } from '@memomori-app/charon/parser'
import { send } from '@memomori-app/shade/editor-page/bridge'

type Waiting = {
  url: Promise<string | null>
  settle: (url: string | null) => void
}

const images = new Map<string, Waiting>()

function imageUrl(path: string) {
  const known = images.get(path)
  if (known) return known.url
  let settle: Waiting['settle'] = () => {}
  const url = new Promise<string | null>((resolve) => {
    settle = resolve
  })
  images.set(path, { url, settle })
  send({ type: 'image', path })
  return url
}

export function settleImage(path: string, url: string | null) {
  images.get(path)?.settle(url)
  if (url === null) images.delete(path)
}

export function forgetImages() {
  for (const { settle } of images.values()) settle(null)
  images.clear()
}

const drawDiagrams = diagramDrawer({
  fontFamily: 'JetBrains Mono Variable, monospace',
})

export async function render(source: string) {
  const html = await drawDiagrams(await renderToHtml(source))
  const { html: filled } = await fillImagesWith(
    html,
    async (path) => (await imageUrl(path)) ?? undefined,
  )
  return filled
}

export async function linkHref(source: string) {
  const template = document.createElement('template')
  template.innerHTML = await renderToHtml(source)
  return template.content.querySelector('a')?.getAttribute('href') ?? null
}
