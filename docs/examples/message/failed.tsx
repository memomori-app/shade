import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function Failed() {
  const { toast } = useToast()

  return (
    <Message
      title="Couldn’t load the notes."
      description="Check your connection."
      onRetry={() => toast('Trying again')}
    />
  )
}
