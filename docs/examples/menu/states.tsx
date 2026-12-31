import { ChevronDown, Pencil, Star, Undo2 } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Kbd } from '@memomori-app/shade/core/components/atoms/kbd'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function EditActions() {
  const { toast } = useToast()

  return (
    <ActionMenu
      title="Ferns"
      trigger={<Button variant="outline" />}
      triggerContent={
        <>
          Edit
          <ChevronDown />
        </>
      }
      actions={[
        {
          key: 'rename',
          label: 'Rename',
          icon: <Pencil size={16} />,
          trailing: (
            <span className="ml-auto">
              <Kbd>F2</Kbd>
            </span>
          ),
          onClick: () => toast('Rename'),
        },
        {
          key: 'star',
          label: 'Star',
          icon: <Star size={16} />,
          pending: true,
          onClick: () => {},
        },
        {
          key: 'undo',
          label: 'Undo',
          icon: <Undo2 size={16} />,
          disabled: true,
          onClick: () => {},
        },
      ]}
    />
  )
}
