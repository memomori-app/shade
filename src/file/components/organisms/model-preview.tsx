import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { clsx } from 'clsx'
import { Pause, Play, ZoomIn, ZoomOut } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { RotateIcon } from '@memomori-app/shade/file/components/atoms/rotate-icon'
import { ModelSkeleton } from '@memomori-app/shade/file/components/atoms/model-skeleton'
import {
  MediaFailure,
  type MediaFailureText,
} from '@memomori-app/shade/file/components/molecules/media-failure'
import {
  ModelError,
  type ModelProblem,
} from '@memomori-app/shade/file/lib/model-error'
import type { ModelView } from '@memomori-app/shade/file/lib/model-view'
import {
  VIDEO_RATIO,
  videoFrame,
} from '@memomori-app/shade/file/utils/player-frame'

export type ModelFailure = ModelProblem | 'unavailable'

export type ModelPreviewProps = {
  url: string
  fileName: string
  failures: Record<ModelFailure, MediaFailureText>
  refreshUrl?: () => Promise<string | undefined>
  embedded?: boolean
}

const TURN = Math.PI / 2
const ZOOM = 1.2

const ROTATIONS = [
  { key: 'ArrowLeft', direction: 'left', left: -TURN, up: 0 },
  { key: 'ArrowRight', direction: 'right', left: TURN, up: 0 },
  { key: 'ArrowUp', direction: 'up', left: 0, up: -TURN },
  { key: 'ArrowDown', direction: 'down', left: 0, up: TURN },
] as const

const KEYS: Record<string, (view: ModelView) => void> = {
  ...Object.fromEntries(
    ROTATIONS.map(({ key, left, up }) => [
      key,
      (view: ModelView) => view.turn(left, up),
    ]),
  ),
  '+': (view) => view.zoom(ZOOM),
  '=': (view) => view.zoom(ZOOM),
  '-': (view) => view.zoom(1 / ZOOM),
}

async function download(
  url: string,
  refreshUrl: ModelPreviewProps['refreshUrl'],
  signal: AbortSignal,
) {
  const first = await fetch(url, { signal }).catch(() => null)
  signal.throwIfAborted()
  if (first?.ok) return first.arrayBuffer()
  const fresh = await refreshUrl?.()
  const second = fresh && (await fetch(fresh, { signal }))
  if (!second || !second.ok) throw new Error('The model did not load')
  return second.arrayBuffer()
}

export function ModelPreview({
  embedded = false,
  failures,
  ...props
}: ModelPreviewProps) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null)
  const near = useNear(frame, embedded)
  const [failure, setFailure] = useState<ModelFailure | null>(null)
  const bytes = useRef<ArrayBuffer | null>(null)

  if (failure)
    return (
      <MediaFailure
        {...failures[failure]}
        onRetry={failure === 'unavailable' ? () => setFailure(null) : undefined}
      />
    )

  return (
    <div
      ref={setFrame}
      className={clsx(
        'relative overflow-hidden',
        embedded
          ? 'media-skin m-auto rounded-xs bg-surface-subtle sm:rounded-md'
          : 'min-h-0 w-full flex-1',
      )}
      style={embedded ? videoFrame(VIDEO_RATIO) : undefined}
    >
      {near && (
        <ModelCanvas
          {...props}
          embedded={embedded}
          bytes={bytes}
          onFail={setFailure}
        />
      )}
    </div>
  )
}

function ModelCanvas({
  url,
  fileName,
  refreshUrl,
  embedded,
  bytes,
  onFail,
}: Omit<ModelPreviewProps, 'failures' | 'embedded'> & {
  embedded: boolean
  bytes: React.RefObject<ArrayBuffer | null>
  onFail: (failure: ModelFailure) => void
}) {
  const container = useRef<HTMLDivElement | null>(null)
  const [view, setView] = useState<ModelView | null>(null)
  const [used, setUsed] = useState(false)
  const [playing, setPlaying] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const source = useLatest({ url, refreshUrl, onFail })

  useEffect(() => {
    const abort = new AbortController()
    const { signal } = abort
    let drawn: ModelView | null = null

    async function show() {
      const { url, refreshUrl } = source.current
      const [{ drawModel }, model] = await Promise.all([
        import('@memomori-app/shade/file/lib/model-view'),
        bytes.current ?? download(url, refreshUrl, signal),
      ])
      bytes.current = model
      drawn = await drawModel(container.current!, model, {
        signal,
        inPage: embedded,
        onLost: () => source.current.onFail('unavailable'),
      })
      setView(drawn)
    }
    show().catch((error: unknown) => {
      if (signal.aborted) return
      console.warn('Could not show a 3D model', error)
      source.current.onFail(
        error instanceof ModelError ? error.problem : 'unavailable',
      )
    })

    return () => {
      abort.abort()
      drawn?.remove()
      setView(null)
    }
  }, [bytes, embedded, source])

  useEffect(() => {
    if (view?.animated) view.play(playing)
  }, [view, playing])

  return (
    <div
      className="absolute inset-0"
      onPointerEnter={() => setUsed(true)}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setUsed(false)
      }}
    >
      <div
        ref={container}
        role="application"
        aria-label={`3D model ${fileName}`}
        aria-busy={!view}
        tabIndex={0}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        onKeyDown={(event) => {
          if (event.metaKey || event.ctrlKey || event.altKey) return
          const act = KEYS[event.key]
          if (!act || !view) return
          event.preventDefault()
          event.stopPropagation()
          act(view)
        }}
      />
      {!view && (
        <div className="pointer-events-none absolute inset-0 flex">
          <ModelSkeleton />
        </div>
      )}
      {view && (
        <div
          className={clsx(
            surfaceClass(),
            'absolute right-3 bottom-3 flex gap-1 p-1',
            embedded &&
              !used &&
              'pointer-events-none opacity-0 focus-within:opacity-100',
          )}
        >
          {view.animated && (
            <ViewButton
              label={playing ? 'Pause' : 'Play'}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause /> : <Play />}
            </ViewButton>
          )}
          <ViewButton label="Zoom out" onClick={() => view.zoom(1 / ZOOM)}>
            <ZoomOut />
          </ViewButton>
          <ViewButton label="Zoom in" onClick={() => view.zoom(ZOOM)}>
            <ZoomIn />
          </ViewButton>
          {ROTATIONS.map(({ direction, left, up }) => (
            <ViewButton
              key={direction}
              label={`Rotate ${direction}`}
              onClick={() => view.turn(left, up)}
            >
              <RotateIcon direction={direction} />
            </ViewButton>
          ))}
        </div>
      )}
    </div>
  )
}

function ViewButton(props: Omit<ComponentProps<typeof IconButton>, 'size'>) {
  return (
    <Tooltip>
      <TooltipTrigger render={<IconButton {...props} size="sm" />} />
      <TooltipContent>{props.label}</TooltipContent>
    </Tooltip>
  )
}

function useNear(el: HTMLElement | null, watched: boolean): boolean {
  const [near, setNear] = useState(false)

  useEffect(() => {
    if (!el || !watched) return
    const observer = new IntersectionObserver(
      (entries) => setNear(entries.at(-1)!.isIntersecting),
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [el, watched])

  return near || !watched
}
