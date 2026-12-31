import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

const save = () => new Promise((resolve) => setTimeout(resolve, 1500))

export default function SaveNote() {
  const { toast } = useToast()

  return (
    <Button
      variant="outline"
      onClick={() =>
        toast(
          {
            message: 'Couldn’t save Ferns',
            description: 'Check your connection.',
            danger: true,
          },
          8000,
          { label: 'Try again', onClick: save },
        )
      }
    >
      Save
    </Button>
  )
}
