export function NameTag({ children }: { children?: string }) {
  if (!children) return null
  return (
    <span className="ml-1 shrink-0 rounded-full border border-line-strong px-2 py-1 text-xs leading-none font-normal text-muted">
      {children}
    </span>
  )
}
