import { useState } from 'react'
import { PathBar } from '@memomori-app/shade/file/components/organisms/path-bar'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

const path = [
  { label: 'Files', href: '#files' },
  { label: 'Garden', href: '#garden' },
]
const options = [
  { label: 'Name', field: 'name' },
  { label: 'Updated', field: 'updated' },
]

export default function NarrowBar() {
  const { toast } = useToast()
  const [field, setField] = useState('name')

  return (
    <div className="flex w-75 max-w-full">
      <PathBar
        narrow
        path={path}
        sort={{ options, field, direction: 'asc', onSort: setField }}
        onSearch={() => toast('Search')}
      />
    </div>
  )
}
