import { LinksSection } from '@memomori-app/shade/markdown/components/molecules/links-section'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function NoteLinks() {
  const { toast } = useToast()

  return (
    <div className="w-72">
      <LinksSection
        title="Links to notes"
        links={[
          { id: '1', label: 'Watering plan' },
          { id: '2', label: 'Ferns', problem: 'ambiguous' },
          { id: '3', label: 'Greenhouse', problem: 'broken' },
        ]}
        onNavigate={(link) => toast(`Open ${link.label}`)}
      />
    </div>
  )
}
