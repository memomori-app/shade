import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

export function ErrorScreen({
  title = 'Something went wrong.',
  description = 'This page could not be loaded. Try again in a moment.',
}: {
  title?: string
  description?: ReactNode
}) {
  return (
    <Message
      fill
      icon={<TriangleAlert size={48} />}
      title={title}
      description={description}
      retryLabel="Reload"
      onRetry={() => window.location.reload()}
    />
  )
}
