import { useEffect, useRef, useState } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import {
  LINK_HOVER_EVENTS,
  type LinkHoverTarget,
} from '@memomori-app/shade/markdown/lib/codemirror/link-hover'

export const LINK_HOVER_OPEN_MS = 500
export const LINK_HOVER_SWITCH_MS = 150
export const LINK_HOVER_CLOSE_MS = 250

export function useHoverTarget<Target>(enabled: boolean) {
  const [hovered, setHovered] = useState<LinkHoverTarget<Target> | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const shown = enabled && hovered?.live() ? hovered : null

  useEffect(() => () => clearTimeout(timer.current), [])

  function settle(ms: number, next: LinkHoverTarget<Target> | null) {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setHovered(next), ms)
  }

  function hold() {
    clearTimeout(timer.current)
  }

  return {
    hovered: shown,
    enter(target: LinkHoverTarget<Target>) {
      if (!enabled) return
      if (target.key === shown?.key) hold()
      else settle(shown ? LINK_HOVER_SWITCH_MS : LINK_HOVER_OPEN_MS, target)
    },
    leave() {
      if (shown) settle(LINK_HOVER_CLOSE_MS, null)
      else hold()
    },
    close() {
      clearTimeout(timer.current)
      setHovered(null)
    },
    cardHandlers: {
      onPointerEnter: hold,
      onPointerLeave: () => settle(LINK_HOVER_CLOSE_MS, null),
    },
  }
}

export function useSourceLinkHover<Target>(
  containerRef: React.RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  const card = useHoverTarget<Target>(enabled)
  const cardRef = useLatest(card)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !enabled) return
    const onEnter = (event: Event) =>
      cardRef.current.enter(
        (event as CustomEvent<LinkHoverTarget<Target>>).detail,
      )
    const onLeave = () => cardRef.current.leave()
    const onClose = () => cardRef.current.close()
    container.addEventListener(LINK_HOVER_EVENTS.enter, onEnter)
    container.addEventListener(LINK_HOVER_EVENTS.leave, onLeave)
    container.addEventListener(LINK_HOVER_EVENTS.close, onClose)
    return () => {
      container.removeEventListener(LINK_HOVER_EVENTS.enter, onEnter)
      container.removeEventListener(LINK_HOVER_EVENTS.leave, onLeave)
      container.removeEventListener(LINK_HOVER_EVENTS.close, onClose)
    }
  }, [containerRef, enabled, cardRef])

  return card
}
