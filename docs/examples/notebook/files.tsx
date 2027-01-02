import { NotebookFiles } from '@memomori-app/shade/code/components/molecules/notebook-files'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function CellFiles() {
  const { toast } = useToast()
  return (
    <NotebookFiles
      read={['harvest.csv']}
      made={['totals.csv']}
      seconds={1.4}
      onOpen={(path) => toast(`Open ${path}`)}
      onDownload={(path) => toast(`Download ${path}`)}
    />
  )
}
