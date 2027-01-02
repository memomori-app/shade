import { useState } from 'react'
import type { EditorView } from '@codemirror/view'
import type { Containers } from '@memomori-app/charon/containers'
import {
  CodeEditor,
  type CodeEditorProps,
} from '@memomori-app/shade/code/components/organisms/code-editor'
import { EmojiPicker } from '@memomori-app/shade/core/components/molecules/emoji-picker'
import { LinkForm } from '@memomori-app/shade/markdown/components/molecules/link-form'
import { belowCaret } from '@memomori-app/shade/markdown/lib/codemirror/caret-place'
import { emojiAsker } from '@memomori-app/shade/markdown/lib/codemirror/insert-emoji'
import { linkAsker } from '@memomori-app/shade/markdown/lib/codemirror/insert-link'
import { insertInline } from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import {
  noteExtensions,
  noteLanguageWith,
} from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'

type EmojiPlace = { view: EditorView; x: number; y: number }

export function MarkdownEditor({
  containers,
  extensions,
  ...props
}: Omit<CodeEditorProps, 'language'> & { containers?: Containers }) {
  const [linking, setLinking] = useState<EditorView | null>(null)
  const [picking, setPicking] = useState<EmojiPlace | null>(null)
  return (
    <>
      <CodeEditor
        {...props}
        language={noteLanguageWith(containers)}
        extensions={[
          noteExtensions(extensions, containers),
          linkAsker.of(setLinking),
          emojiAsker.of((view) => setPicking({ view, ...belowCaret(view) })),
        ]}
      />
      {linking && <LinkForm view={linking} onClose={() => setLinking(null)} />}
      {picking && (
        <EmojiPicker
          position={picking}
          side="bottom"
          onSelect={(emoji) => insertInline(picking.view, emoji, '')}
          onClose={() => setPicking(null)}
        />
      )}
    </>
  )
}
