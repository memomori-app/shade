import { CodeEditor } from '@memomori-app/shade/code/components/organisms/code-editor'
import { formatting } from '@memomori-app/shade/code/lib/codemirror/format'
import { vimKeys } from '@memomori-app/shade/code/lib/codemirror/vim-keys'

const extensions = [vimKeys(), formatting()]

export default function VimAndFormat() {
  return (
    <CodeEditor
      doc="const plant = {name: 'Fern',   everyDays: 2}"
      fileName="plant.ts"
      lineNumbers="relative"
      extensions={extensions}
      className="h-full pt-4"
    />
  )
}
