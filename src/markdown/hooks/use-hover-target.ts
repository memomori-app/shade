import { useEffect, useRef, useState } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { isOnPathTo, type Point } from '@memomori-app/shade/core/lib/hover-path'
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
  const cardRef = useRef<HTMLDivElement>(null)
  const pointer = useRef<Point | null>(null)
  const leftAt = useRef<Point | null>(null)
  const next = useRef<LinkHoverTarget<Target> | null>(null)
  const shown = enabled && hovered?.live() ? hovered : null
  const isShown = shown !== null

  useEffect(() => () => clearTimeout(timer.current), [])

  function settle(ms: number, target: LinkHoverTarget<Target> | null) {
    clearTimeout(timer.current)
    next.current = target
    timer.current = setTimeout(() => {
      leftAt.current = null
      setHovered(target)
    }, ms)
  }

  function hold() {
    clearTimeout(timer.current)
    leftAt.current = null
  }

  function isHeadingToCard() {
    const card = cardRef.current?.getBoundingClientRect()
    return Boolean(
      card &&
      leftAt.current &&
      pointer.current &&
      isOnPathTo(card, leftAt.current, pointer.current),
    )
  }

  const followRef = useLatest(() => {
    if (isHeadingToCard()) settle(LINK_HOVER_CLOSE_MS, next.current)
  })

  useEffect(() => {
    if (!isShown) return
    const onMove = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY }
      followRef.current()
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointermove', onMove)
      pointer.current = null
      leftAt.current = null
    }
  }, [isShown, followRef])

  return {
    hovered: shown,
    enter(target: LinkHoverTarget<Target>) {
      if (!enabled) return
      if (target.key === shown?.key) {
        hold()
        return
      }
      if (shown) leftAt.current ??= pointer.current
      settle(
        !shown
          ? LINK_HOVER_OPEN_MS
          : isHeadingToCard()
            ? LINK_HOVER_CLOSE_MS
            : LINK_HOVER_SWITCH_MS,
        target,
      )
    },
    leave() {
      if (!shown) {
        hold()
        return
      }
      leftAt.current ??= pointer.current
      settle(LINK_HOVER_CLOSE_MS, null)
    },
    close() {
      hold()
      setHovered(null)
    },
    cardHandlers: {
      ref: cardRef,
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
