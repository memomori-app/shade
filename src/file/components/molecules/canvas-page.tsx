import {
  CanvasCardBox,
  CanvasEdges,
  CanvasGroups,
  CanvasLabels,
  READABLE_SCALE,
  type CanvasContent,
} from '@memomori-app/shade/file/components/molecules/canvas-scene'
import type { Canvas } from '@memomori-app/shade/file/lib/canvas/canvas'
import {
  fitCamera,
  type Size,
} from '@memomori-app/shade/file/lib/canvas/camera'
import { drawnEdges } from '@memomori-app/shade/file/lib/canvas/edge-path'

export function CanvasPage({
  canvas,
  page,
  ...content
}: CanvasContent & { canvas: Canvas; page: Size }) {
  const { bounds } = canvas
  if (!bounds) return null
  const { scale } = fitCamera(bounds, page)
  const height = Math.min(page.height, bounds.height * scale + 64)
  const camera = fitCamera(bounds, { width: page.width, height })

  return (
    <div
      className="relative overflow-hidden"
      style={{ width: page.width, height, breakInside: 'avoid' }}
    >
      <div
        className="absolute top-0 left-0 size-0 origin-top-left"
        style={{
          ['--canvas-scale' as string]: camera.scale,
          transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
        }}
      >
        <CanvasGroups groups={canvas.groups} renderFile={content.renderFile} />
        <CanvasEdges edges={drawnEdges(canvas)} />
        {canvas.cards.map((card) => (
          <CanvasCardBox
            key={card.id}
            card={card}
            detail="full"
            renderText={content.renderText}
            renderFile={content.renderFile}
          />
        ))}
        <CanvasLabels
          {...content}
          groups={canvas.groups}
          cards={canvas.cards}
          fileNames={camera.scale >= READABLE_SCALE}
        />
      </div>
    </div>
  )
}
