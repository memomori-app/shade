import { ChevronDown, Download, Link, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import { useCopyToClipboard } from '@memomori-app/shade/core/hooks/use-copy-to-clipboard'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function NoteActions() {
  const { toast } = useToast()
  const { copy } = useCopyToClipboard()

  return (
    <ActionMenu
      title="Watering plan"
      trigger={<Button variant="outline" />}
      triggerContent={
        <>
          Actions
          <ChevronDown />
        </>
      }
      actions={[
        {
          key: 'rename',
          label: 'Rename',
          icon: <Pencil size={16} />,
          onClick: () => toast('Rename'),
        },
        {
          key: 'download',
          label: 'Download',
          icon: <Download size={16} />,
          onClick: () => toast('Download'),
        },
        {
          key: 'copy-link',
          label: 'Copy link',
          doneLabel: 'Link copied',
          icon: <Link size={16} />,
          onClick: () => copy(location.href),
        },
        {
          key: 'delete',
          label: 'Delete',
          icon: <Trash2 size={16} />,
          danger: true,
          separatorBefore: true,
          onClick: () => toast('Delete'),
        },
      ]}
    />
  )
}
