import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { PathBar } from '@memomori-app/shade/file/components/organisms/path-bar'

const path = [{ label: 'Garden', href: '#garden' }]

export default function FileBar() {
  const [name, setName] = useState('ferns.md')
  const [editing, setEditing] = useState(false)

  return (
    <div className="w-full">
      <PathBar
        path={path}
        file={{
          fileName: name,
          editing,
          onSubmitRename: (next) => {
            setName(next)
            setEditing(false)
          },
          onCancelRename: () => setEditing(false),
        }}
        menu={[
          {
            key: 'rename',
            label: 'Rename',
            icon: <Pencil size={16} />,
            onClick: () => setEditing(true),
          },
        ]}
        actions={
          <Button variant="ghost" size="sm">
            History
          </Button>
        }
      />
    </div>
  )
}
