import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type { LucideIcon } from 'lucide-react'

type Drawn = { svg: Node | null; waiting: HTMLElement[] }

const icons = new WeakMap<LucideIcon, Map<number, Drawn>>()

function draw(Icon: LucideIcon, size: number): Drawn {
  const drawn: Drawn = { svg: null, waiting: [] }
  const keep = (svg: SVGSVGElement | null) => {
    if (!svg || drawn.svg) return
    drawn.svg = svg.cloneNode(true)
    for (const el of drawn.waiting.splice(0))
      el.append(drawn.svg.cloneNode(true))
  }
  createRoot(document.createElement('span')).render(
    createElement(Icon, { size, ref: keep }),
  )
  return drawn
}

export function drawIcon(Icon: LucideIcon, size: number) {
  const el = document.createElement('span')
  el.style.display = 'flex'
  el.style.flexShrink = '0'
  el.style.width = el.style.height = `${size}px`
  const sizes = icons.get(Icon) ?? new Map<number, Drawn>()
  icons.set(Icon, sizes)
  const drawn = sizes.get(size) ?? draw(Icon, size)
  sizes.set(size, drawn)
  if (drawn.svg) el.append(drawn.svg.cloneNode(true))
  else drawn.waiting.push(el)
  return el
}
