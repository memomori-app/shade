export function LineChangeCount({
  changes,
}: {
  changes: { added: number; removed: number } | undefined
}) {
  if (!changes || (changes.added === 0 && changes.removed === 0)) return null

  return (
    <span className="inline-flex gap-1.5 text-xs tabular-nums">
      {changes.added > 0 && (
        <span className="text-success">+{changes.added}</span>
      )}
      {changes.removed > 0 && (
        <span className="text-danger">−{changes.removed}</span>
      )}
    </span>
  )
}
