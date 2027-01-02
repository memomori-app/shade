import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { clsx } from 'clsx'
import { Maximize, ZoomIn, ZoomOut } from 'lucide-react'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { plural } from '@memomori-app/shade/core/utils/format'
import { ViewButton } from '@memomori-app/shade/file/components/atoms/view-button'
import {
  CanvasCardBox,
  CanvasEdges,
  CanvasGroups,
  CanvasLabels,
  READABLE_SCALE,
  type CanvasContent,
} from '@memomori-app/shade/file/components/molecules/canvas-scene'
import {
  useCamera,
  type CameraActions,
  type Shown,
} from '@memomori-app/shade/file/hooks/use-camera'
import { touches } from '@memomori-app/shade/file/lib/canvas/camera'
import {
  parseCanvas,
  type Box,
  type Canvas,
  type CanvasCard,
} from '@memomori-app/shade/file/lib/canvas/canvas'
import { drawnEdges } from '@memomori-app/shade/file/lib/canvas/edge-path'
import { fileKindOf } from '@memomori-app/shade/file/utils/file-kind'

const ZOOM = 1.25
const PAN_PX = 80
const VISIBLE_TEXT_SCALE = 0.12
const ALWAYS_DRAWN = 40
const CARDS_A_FRAME = 4

const KEYS: Record<string, (actions: CameraActions) => void> = {
  ArrowLeft: ({ pan }) => pan(PAN_PX, 0),
  ArrowRight: ({ pan }) => pan(-PAN_PX, 0),
  ArrowUp: ({ pan }) => pan(0, PAN_PX),
  ArrowDown: ({ pan }) => pan(0, -PAN_PX),
  '+': ({ zoom }) => zoom(ZOOM),
  '=': ({ zoom }) => zoom(ZOOM),
  '-': ({ zoom }) => zoom(1 / ZOOM),
  '0': ({ fit }) => fit(),
}

export type CanvasViewProps = CanvasContent & {
  content: string
  name: string
  embedded?: boolean
}

export function CanvasView({ content, ...props }: CanvasViewProps) {
  const text = useDeferredValue(content)
  const parsed = useMemo(() => parseCanvas(text), [text])
  const [canvas, setCanvas] = useState(parsed.ok ? parsed : null)
  if (parsed.ok && parsed !== canvas) setCanvas(parsed)

  if (!canvas)
    return <Message fill role="alert" title={parsed.ok ? '' : parsed.error} />

  const problem = !parsed.ok
    ? `${parsed.error} The canvas shows the last valid version.`
    : canvas.unreadable > 0 &&
      `${plural(canvas.unreadable, 'card')} can’t be read.`
  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col">
      {problem && (
        <p
          role="alert"
          className="border-b border-line bg-surface px-4 py-2 text-sm text-danger"
        >
          {problem}
        </p>
      )}
      {canvas.bounds ? (
        <Board {...props} canvas={canvas} bounds={canvas.bounds} />
      ) : (
        <Message fill title="This canvas is empty." />
      )}
    </div>
  )
}

function Board({
  canvas,
  bounds,
  name,
  embedded = false,
  renderText,
  renderFile,
  fileHref,
  onOpenFile,
}: Omit<CanvasViewProps, 'content'> & {
  canvas: Canvas
  bounds: NonNullable<Canvas['bounds']>
}) {
  const frame = useRef<HTMLDivElement | null>(null)
  const board = useRef<HTMLDivElement | null>(null)
  const labels = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<string | null>(null)
  const { shown, camera } = useCamera({
    frame,
    board,
    labels,
    bounds,
    inPage: embedded,
    ownsPointer: (target) =>
      target.closest('[data-canvas-card][data-active]') !== null,
  })

  const edges = useMemo(() => drawnEdges(canvas), [canvas])
  const area = shown?.area
  const groups = useTouching(canvas.groups, area)
  const cards = useTouching(canvas.cards, area)
  const seenEdges = useMemo(
    () => (area ? edges.filter(({ box }) => touches(box, area)) : []),
    [edges, area],
  )
  const shownEdges = useKept(seenEdges)
  const detailed = useDetailed(cards, shown)
  const otherwise = shown && shown.scale >= VISIBLE_TEXT_SCALE ? 'plain' : 'box'

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && active !== null) {
      event.stopPropagation()
      setActive(null)
      return
    }
    if (event.target !== frame.current) return
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const act = KEYS[event.key]
    if (!act) return
    event.preventDefault()
    event.stopPropagation()
    if (camera.current) act(camera.current)
  }

  const cardAt = (target: EventTarget) =>
    (target as Element)
      .closest('[data-canvas-card]')
      ?.getAttribute('data-canvas-card') ?? null

  return (
    <div className="relative min-h-0 w-full flex-1">
      <div
        ref={frame}
        role="group"
        aria-label={`Canvas ${name}`}
        tabIndex={0}
        className={clsx(
          'canvas-frame absolute inset-0 overflow-clip bg-surface',
          embedded ? 'touch-pan-y' : 'touch-none',
        )}
        onKeyDown={onKeyDown}
        onClick={(event) => setActive(cardAt(event.target))}
        onFocus={(event) => {
          if (!event.target.matches(':focus-visible')) return
          const id = cardAt(event.target)
          const card = canvas.cards.find((card) => card.id === id)
          if (card) camera.current?.reveal(card)
        }}
      >
        <div
          ref={board}
          className="absolute top-0 left-0 size-0 origin-top-left"
        >
          <CanvasGroups groups={groups} renderFile={renderFile} />
          <CanvasEdges edges={shownEdges} />
          {cards.map((card) => (
            <CanvasCardBox
              key={card.id}
              card={card}
              detail={detailed.has(card.id) ? 'full' : otherwise}
              active={active === card.id}
              renderText={renderText}
              renderFile={renderFile}
            />
          ))}
        </div>
        <div
          ref={labels}
          className="absolute top-0 left-0 size-0 origin-top-left"
        >
          <CanvasLabels
            groups={groups}
            cards={cards}
            fileNames={(shown?.scale ?? 0) >= READABLE_SCALE}
            fileHref={fileHref}
            onOpenFile={onOpenFile}
          />
        </div>
      </div>
      <div
        className={clsx(
          surfaceClass(),
          'absolute right-3 flex gap-1 p-1',
          embedded
            ? 'bottom-3'
            : 'bottom-[calc(0.75rem+var(--fab-clearance,0px))]',
        )}
      >
        <ViewButton
          label="Zoom out"
          onClick={() => camera.current?.zoom(1 / ZOOM)}
        >
          <ZoomOut />
        </ViewButton>
        <ViewButton label="Zoom in" onClick={() => camera.current?.zoom(ZOOM)}>
          <ZoomIn />
        </ViewButton>
        <ViewButton
          label="Show everything"
          onClick={() => camera.current?.fit()}
        >
          <Maximize />
        </ViewButton>
      </div>
    </div>
  )
}

function useKept<T>(list: readonly T[]): readonly T[] {
  const [kept, setKept] = useState(list)
  if (kept.length === list.length && kept.every((item, i) => item === list[i]))
    return kept
  setKept(list)
  return list
}

function useTouching<T extends Box>(boxes: readonly T[], area?: Box) {
  return useKept(
    useMemo(
      () => (area ? boxes.filter((box) => touches(box, area)) : []),
      [boxes, area],
    ),
  )
}

const isPicture = (card: CanvasCard) =>
  card.type === 'file' && fileKindOf(card.file) === 'image'

function useDetailed(
  cards: readonly CanvasCard[],
  shown: Shown | null,
): ReadonlySet<string> {
  const [detailed, setDetailed] = useState<ReadonlySet<string>>(new Set())
  const still = shown?.still ?? false
  const readable =
    (shown?.scale ?? 0) >= READABLE_SCALE || cards.length <= ALWAYS_DRAWN
  const area = shown?.area
  const latest = useLatest(detailed)

  useEffect(() => {
    if (!still || !area) return
    const middle = { x: area.x + area.width / 2, y: area.y + area.height / 2 }
    const distance = ({ x, y, width, height }: CanvasCard) =>
      Math.hypot(x + width / 2 - middle.x, y + height / 2 - middle.y)
    const wanted = cards
      .filter((card) => readable || isPicture(card))
      .sort((a, b) => distance(a) - distance(b))
      .map(({ id }) => id)
    let request = 0
    const drawMore = (current: ReadonlySet<string>) => {
      const next = new Set(wanted.filter((id) => current.has(id)))
      const waiting = wanted.filter((id) => !next.has(id))
      for (const id of waiting.slice(0, CARDS_A_FRAME)) next.add(id)
      if (waiting.length > 0 || next.size !== current.size) setDetailed(next)
      if (waiting.length > CARDS_A_FRAME)
        request = requestAnimationFrame(() => drawMore(next))
    }
    drawMore(latest.current)
    return () => cancelAnimationFrame(request)
  }, [cards, still, readable, area, latest])

  return detailed
}
