export function UploadLine({ percent }: { percent: number }) {
  return (
    <span
      aria-hidden
      className="absolute bottom-0 left-2 h-0.5 rounded-full bg-selected transition-[width] duration-150"
      style={{ width: `calc((100% - 1rem) * ${percent / 100})` }}
    />
  )
}
