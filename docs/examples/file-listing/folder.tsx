import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { FileListing } from '@memomori-app/shade/file/components/organisms/file-listing'
import { FileViewModeToggle } from '@memomori-app/shade/file/components/molecules/file-view-mode-toggle'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'
import type { FileViewMode } from '@memomori-app/shade/file/state/domain/file-view-mode'
import {
  entryKey,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

const updatedAt = Date.UTC(2026, 2, 27)
const start: ListEntry[] = [
  { kind: 'directory', id: '1', path: 'Seeds', itemCount: 3, updatedAt },
  { kind: 'file', id: '2', path: 'ferns.md', size: 2048, updatedAt },
  { kind: 'file', id: '3', path: 'plan.pdf', size: 88000, updatedAt },
  { kind: 'file', id: '4', path: 'pots.csv', size: 640, updatedAt },
]

const labels = {
  loading: 'Loading the folder',
  error: { title: 'Couldn’t load this folder.' },
  count: (count: number) => `${count} items`,
}

export default function Folder() {
  const { toast } = useToast()
  const [entries, setEntries] = useState(start)
  const [selected, setSelected] = useState(new Set<string>())
  const [viewMode, setViewMode] = useState<FileViewMode>('list')

  function remove(keys: Set<string>) {
    setEntries(entries.filter((entry) => !keys.has(entryKey(entry))))
    setSelected(new Set())
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <Flex justify="end">
        <FileViewModeToggle mode={viewMode} onSelect={setViewMode} />
      </Flex>
      <FileListing
        listing="garden"
        labels={labels}
        ready
        viewMode={viewMode}
        entries={entries}
        emptyState={<Message title="This folder is empty." />}
        list={{
          selected,
          selecting: selected.size > 0,
          onOpen: (entry) => toast(`Open ${entry.path}`),
          onToggleSelect: (entry) => {
            const next = new Set(selected)
            if (!next.delete(entryKey(entry))) next.add(entryKey(entry))
            setSelected(next)
          },
          getActions: (entry) => [
            {
              key: 'delete',
              label: 'Delete',
              icon: <Trash2 size={16} />,
              danger: true,
              onClick: () => remove(new Set([entryKey(entry)])),
            },
          ],
        }}
        selection={{
          count: selected.size,
          onClear: () => setSelected(new Set()),
          actions: [
            {
              key: 'delete',
              label: 'Delete',
              icon: <Trash2 size={16} />,
              danger: true,
              onClick: () => remove(selected),
            },
          ],
        }}
      />
    </div>
  )
}
