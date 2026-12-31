import { useState } from 'react'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { LoadMoreSentinel } from '@memomori-app/shade/core/components/molecules/load-more-sentinel'

export default function EndlessList() {
  const [shown, setShown] = useState(20)
  const [loading, setLoading] = useState(false)

  function loadMore() {
    setLoading(true)
    setTimeout(() => {
      setShown(shown + 20)
      setLoading(false)
    }, 800)
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <Stack gap={3}>
        {Array.from({ length: shown }, (_, index) => (
          <Text key={index}>Note {index + 1}</Text>
        ))}
      </Stack>
      <LoadMoreSentinel
        hasNextPage={shown < 100}
        isFetchingNextPage={loading}
        onLoadMore={loadMore}
      />
    </div>
  )
}
