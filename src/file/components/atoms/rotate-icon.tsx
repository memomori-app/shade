const DIRECTIONS = {
  left: 'matrix(-1 0 0 1 24 0)',
  right: undefined,
  up: 'matrix(0 -1 1 0 0 24)',
  down: 'matrix(0 1 1 0 0 0)',
}

export function RotateIcon({
  direction,
}: {
  direction: keyof typeof DIRECTIONS
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform={DIRECTIONS[direction]}>
        <path d="M19.5 7.3C18 5.6 15.2 4.5 12 4.5c-5.2 0-9.5 2.7-9.5 6.2S6.8 17 12 17h9" />
        <path d="m17 13 4 4-4 4" />
      </g>
    </svg>
  )
}
