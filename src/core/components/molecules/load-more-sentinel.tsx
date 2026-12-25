import { useEffect, useRef } from 'react'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

export function LoadMoreSentinel({
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: {
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const onLoadMoreRef = useLatest(onLoadMore)
  const fetchingRef = useLatest(isFetchingNextPage)

  useEffect(() => {
    if (!hasNextPage) return
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (fetchingRef.current) return
        if (entries.some((entry) => entry.isIntersecting))
          onLoadMoreRef.current()
      },
      { rootMargin: '1500px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasNextPage, onLoadMoreRef, fetchingRef])

  if (!hasNextPage && !isFetchingNextPage) return null

  return (
    <div
      ref={ref}
      className="flex justify-center items-center py-4 text-sm text-muted"
    >
      {isFetchingNextPage && <Spinner size={14} />}
    </div>
  )
}
