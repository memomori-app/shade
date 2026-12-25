import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'

export function LoadingState() {
  return (
    <div className="flex h-full min-h-0 w-full flex-1 items-center justify-center p-8 text-muted">
      <Spinner size={24} />
    </div>
  )
}
