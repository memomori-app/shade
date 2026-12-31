export function UploadLine({ percent }: { percent: number }) {
  return (
    <span
      aria-hidden
      className="absolute inset-x-2 bottom-0 h-0.5 overflow-hidden rounded-full"
    >
      <span
        className="block h-full rounded-full bg-selected transition-transform duration-150"
        style={{ transform: `translateX(${percent - 100}%)` }}
      />
    </span>
  )
}
