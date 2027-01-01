import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type { LucideIcon } from 'lucide-react'

const drawn = new WeakMap<LucideIcon, Map<number, HTMLElement>>()

export function drawIcon(Icon: LucideIcon, size: number) {
  const sizes = drawn.get(Icon) ?? new Map<number, HTMLElement>()
  const ready = sizes.get(size)
  if (ready?.hasChildNodes()) return ready.cloneNode(true) as HTMLElement
  const el = document.createElement('span')
  el.style.display = 'flex'
  el.style.flexShrink = '0'
  el.style.width = el.style.height = `${size}px`
  drawn.set(Icon, sizes.set(size, el))
  createRoot(el).render(createElement(Icon, { size }))
  return el
}
