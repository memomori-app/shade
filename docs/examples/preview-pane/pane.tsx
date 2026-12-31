import { useState } from 'react'
import { SquareArrowOutUpRight } from 'lucide-react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { PreviewPaneHeader } from '@memomori-app/shade/file/components/molecules/preview-pane-header'
import { PreviewPaneToggle } from '@memomori-app/shade/file/components/molecules/preview-pane-toggle'
import { renameAction } from '@memomori-app/shade/file/lib/entry-actions'

export default function Preview() {
  const [shown, setShown] = useState(true)
  const [name, setName] = useState('ferns.md')
  const [editing, setEditing] = useState(false)

  return (
    <div className="flex h-full">
      <div className="min-w-0 flex-1 p-3">
        <Flex justify="between" align="center">
          <Text>{name}</Text>
          <PreviewPaneToggle enabled={shown} onChange={setShown} />
        </Flex>
      </div>
      {shown && (
        <div className="w-3/5 border-l border-line">
          <PreviewPaneHeader
            fileName={name}
            links={[
              {
                label: 'Open',
                icon: <SquareArrowOutUpRight />,
                href: '#ferns',
              },
            ]}
            menu={[renameAction(() => setEditing(true))]}
            editing={editing}
            onSubmitRename={(next) => {
              setName(next)
              setEditing(false)
            }}
            onCancelRename={() => setEditing(false)}
            onClose={() => setShown(false)}
          />
          <div className="px-4">
            <Text>Water every other day.</Text>
          </div>
        </div>
      )}
    </div>
  )
}
