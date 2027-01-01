import { useState } from 'react'
import type { EditorView } from '@codemirror/view'
import { Check } from 'lucide-react'
import { StatusBar } from '@memomori-app/shade/core/components/molecules/status-bar'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { useTextCounts } from '@memomori-app/shade/markdown/hooks/use-text-counts'

export default function Counts() {
  const [view, setView] = useState<EditorView | null>(null)
  const counts = useTextCounts(view)

  return (
    <div className="flex h-60 w-full flex-col">
      <MarkdownEditor
        doc={'# Balcony garden\n\nWater the ferns on Monday. 土を替える。'}
        label="Balcony garden"
        onMount={setView}
        lineWrapping
        className="min-h-0 flex-1"
      />
      <StatusBar
        start={
          <>
            <Check aria-hidden />
            Saved
          </>
        }
        end={counts && `${counts.words} words · ${counts.sentences} sentences`}
      />
    </div>
  )
}
