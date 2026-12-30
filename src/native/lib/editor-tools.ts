import type { EditorCommand } from '@memomori-app/shade/editor-page/protocol'
import type { Icon } from '@memomori-app/shade/native/lib/icon'
import Bold from 'lucide-react-native/icons/bold'
import Code from 'lucide-react-native/icons/code'
import ExternalLink from 'lucide-react-native/icons/external-link'
import Heading1 from 'lucide-react-native/icons/heading-1'
import Heading2 from 'lucide-react-native/icons/heading-2'
import Heading3 from 'lucide-react-native/icons/heading-3'
import Highlighter from 'lucide-react-native/icons/highlighter'
import Image from 'lucide-react-native/icons/image'
import Italic from 'lucide-react-native/icons/italic'
import Layers from 'lucide-react-native/icons/layers-2'
import Link from 'lucide-react-native/icons/link'
import List from 'lucide-react-native/icons/list'
import ListOrdered from 'lucide-react-native/icons/list-ordered'
import ListTodo from 'lucide-react-native/icons/list-todo'
import Minus from 'lucide-react-native/icons/minus'
import Redo from 'lucide-react-native/icons/redo-2'
import SquareCode from 'lucide-react-native/icons/square-code'
import Strikethrough from 'lucide-react-native/icons/strikethrough'
import TextQuote from 'lucide-react-native/icons/text-quote'
import Undo from 'lucide-react-native/icons/undo-2'
import type { MarkdownEditorHandle } from '@memomori-app/shade/native/components/organisms/markdown-editor'

export type EditorTool = {
  label: string
  Icon: Icon
  run: (editor: MarkdownEditorHandle) => void
}

const tool = (label: string, icon: Icon, command: EditorCommand) => ({
  label,
  Icon: icon,
  run: (editor: MarkdownEditorHandle) => editor.run(command),
})

export const editorTools = {
  undo: tool('Undo', Undo, 'undo'),
  redo: tool('Redo', Redo, 'redo'),
  bold: tool('Bold', Bold, 'bold'),
  italic: tool('Italic', Italic, 'italic'),
  strikethrough: tool('Strikethrough', Strikethrough, 'strikethrough'),
  highlight: tool('Highlight', Highlighter, 'highlight'),
  inlineCode: tool('Inline code', Code, 'inlineCode'),
  heading1: tool('Heading 1', Heading1, 'heading1'),
  heading2: tool('Heading 2', Heading2, 'heading2'),
  heading3: tool('Heading 3', Heading3, 'heading3'),
  bulletList: tool('Bullet list', List, 'bulletList'),
  numberedList: tool('Numbered list', ListOrdered, 'numberedList'),
  taskList: tool('Task list', ListTodo, 'taskList'),
  quote: tool('Quote', TextQuote, 'quote'),
  codeBlock: tool('Code block', SquareCode, 'codeBlock'),
  divider: tool('Divider', Minus, 'divider'),
  link: tool('Link', ExternalLink, 'link'),
  image: tool('Image / Video', Image, 'image'),
  wikilink: tool('Wikilink', Link, 'wikilink'),
  embed: tool('Embed', Layers, 'embed'),
} satisfies Record<EditorCommand, EditorTool>
