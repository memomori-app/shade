import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function MoveNote() {
  const { toast } = useToast()
  const [folder, setFolder] = useState('Journal')

  return (
    <Flex gap={3} wrap>
      <Button variant="outline" onClick={() => toast('Link copied')}>
        Copy link
      </Button>
      <Button
        variant="outline"
        disabled={folder === 'Garden'}
        onClick={() => {
          setFolder('Garden')
          toast('Moved to Garden', 8000, {
            label: 'Undo',
            onClick: () => setFolder('Journal'),
          })
        }}
      >
        Move from {folder}
      </Button>
    </Flex>
  )
}
