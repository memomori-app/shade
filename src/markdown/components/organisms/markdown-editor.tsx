import { useState } from 'react'
import {
  CodeEditor,
  type CodeEditorProps,
} from '@memomori-app/shade/code/components/organisms/code-editor'
import {
  noteExtensions,
  noteLanguage,
} from '@memomori-app/shade/markdown/lib/codemirror/markdown-setup'

export function MarkdownEditor({
  extensions,
  ...props
}: Omit<CodeEditorProps, 'language'>) {
  const [setup] = useState(() => noteExtensions(extensions))
  return <CodeEditor {...props} language={noteLanguage} extensions={setup} />
}
