import type { Box } from '@memomori-app/shade/file/lib/canvas/canvas'
import type { CanvasOutline } from '@memomori-app/shade/file/lib/canvas/outline'

const rect = ({ x, y, width, height }: Box) => ({
  x,
  y,
  width,
  height,
  rx: 8,
  vectorEffect: 'non-scaling-stroke',
})

export function CanvasPicture({
  outline: { viewBox, groups, cards, lines },
}: {
  outline: CanvasOutline
}) {
  return (
    <svg
      aria-hidden
      viewBox={viewBox}
      className="size-full fill-surface-raised stroke-line-hover text-line-hover"
    >
      {groups.map((group, index) => (
        <rect
          key={index}
          {...rect(group)}
          className="fill-surface-subtle"
          style={{ stroke: group.color }}
        />
      ))}
      {lines.map(({ line, color }, index) => (
        <path
          key={index}
          d={line}
          fill="none"
          vectorEffect="non-scaling-stroke"
          style={{ stroke: color }}
        />
      ))}
      {cards.map((card, index) => (
        <rect
          key={index}
          {...rect(card)}
          style={
            card.color
              ? {
                  stroke: card.color,
                  fill: `color-mix(in srgb, ${card.color} 20%, var(--theme-surface-raised))`,
                }
              : undefined
          }
        />
      ))}
    </svg>
  )
}
