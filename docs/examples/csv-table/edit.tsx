import { useMemo, useRef, useState } from 'react'
import { Plus, Rows3, Trash2 } from 'lucide-react'
import { CsvTable } from '@memomori-app/shade/file/components/organisms/csv-table'
import { changeText } from '@memomori-app/shade/file/lib/csv/edits'
import type { CsvEditor } from '@memomori-app/shade/file/lib/csv/editor'

const start = `Plant,Pots,Water
Fern,2,Every 2 days
Basil,12,Every day
Mint,1,Every 3 days
`

export default function EditPlants() {
  const [text, setText] = useState(start)
  const steps = useRef([start])

  const editor = useMemo(
    (): CsvEditor => ({
      write: (base, changes) => {
        const next = changeText(base, changes)
        steps.current.push(next)
        setText(next)
        return next
      },
      undo: () => {
        if (steps.current.length < 2) return
        steps.current.pop()
        const last = steps.current.at(-1)!
        setText(last)
        return last
      },
      redo: () => undefined,
      matchesShortcut: (event, id) =>
        id === 'undo' && event.key === 'z' && (event.metaKey || event.ctrlKey),
      menus: [
        {
          label: 'Row',
          Icon: Rows3,
          groups: [
            [
              { label: 'Add row', Icon: Plus, command: 'insertRowBelow' },
              {
                label: 'Delete row',
                Icon: Trash2,
                command: 'deleteRow',
                danger: true,
              },
            ],
          ],
        },
      ],
    }),
    [],
  )

  return (
    <div className="flex h-full flex-col">
      <CsvTable content={text} delimiter="," editor={editor} />
    </div>
  )
}
