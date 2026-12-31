import type { Containers } from '@memomori-app/charon/containers'
import {
  CodeEditor,
  type CodeEditorProps,
} from '@memomori-app/shade/code/components/organisms/code-editor'
import {
  noteExtensions,
  noteLanguageWith,
} from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'

export function MarkdownEditor({
  containers,
  extensions,
  ...props
}: Omit<CodeEditorProps, 'language'> & { containers?: Containers }) {
  return (
    <CodeEditor
      {...props}
      language={noteLanguageWith(containers)}
      extensions={noteExtensions(extensions, containers)}
    />
  )
}
