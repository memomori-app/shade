import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type { LucideIcon } from 'lucide-react'

export function drawIcon(Icon: LucideIcon, size: number) {
  const el = document.createElement('span')
  el.style.display = 'flex'
  el.style.flexShrink = '0'
  el.style.width = el.style.height = `${size}px`
  createRoot(el).render(createElement(Icon, { size }))
  return el
}
