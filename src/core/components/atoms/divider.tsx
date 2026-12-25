const orientations = {
  horizontal: 'my-1 h-px',
  vertical: 'mx-1 h-5 w-px',
}

export function Divider({
  orientation = 'horizontal',
}: {
  orientation?: keyof typeof orientations
}) {
  return (
    <div
      aria-hidden
      className={`shrink-0 bg-surface-active ${orientations[orientation]}`}
    />
  )
}
