import { useState } from 'react'
import type { EditorView } from '@codemirror/view'
import type { Containers } from '@memomori-app/charon/containers'
import {
  CodeEditor,
  type CodeEditorProps,
} from '@memomori-app/shade/code/components/organisms/code-editor'
import { LinkForm } from '@memomori-app/shade/markdown/components/molecules/link-form'
import { linkAsker } from '@memomori-app/shade/markdown/lib/codemirror/insert-link'
import {
  noteExtensions,
  noteLanguageWith,
} from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'

export function MarkdownEditor({
  containers,
  extensions,
  ...props
}: Omit<CodeEditorProps, 'language'> & { containers?: Containers }) {
  const [linking, setLinking] = useState<EditorView | null>(null)
  return (
    <>
      <CodeEditor
        {...props}
        language={noteLanguageWith(containers)}
        extensions={[
          noteExtensions(extensions, containers),
          linkAsker.of(setLinking),
        ]}
      />
      {linking && <LinkForm view={linking} onClose={() => setLinking(null)} />}
    </>
  )
}
