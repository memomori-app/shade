import {
  Compartment,
  EditorState,
  Facet,
  type Extension,
} from '@codemirror/state'
import {
  EditorView,
  crosshairCursor,
  drawSelection,
  dropCursor,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  rectangularSelection,
  type Command,
  type KeyBinding,
} from '@codemirror/view'
import {
  bracketMatching,
  codeFolding,
  defaultHighlightStyle,
  foldAll,
  foldCode,
  foldGutter,
  foldKeymap,
  indentOnInput,
  syntaxHighlighting,
  unfoldAll,
  unfoldCode,
} from '@codemirror/language'
import { history } from '@codemirror/commands'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { highlightSelectionMatches } from '@codemirror/search'
import { vscodeKeymap } from '@replit/codemirror-vscode-keymap'
import { codeThemeExtension } from '@memomori-app/shade/code/lib/codemirror/code-theme'
import { NO_LANGUAGE } from '@memomori-app/shade/code/lib/codemirror/languages'
import type { ColorScheme } from '@memomori-app/shade/core/lib/theme'

export type EditorSettings = {
  readOnly?: boolean
  lineNumbers?: 'off' | 'on' | 'relative'
  folding?: boolean
  lineWrapping?: boolean
  closeBrackets?: boolean
  grow?: boolean
  compact?: boolean
}

type Appearance = EditorSettings & { colorScheme?: ColorScheme }

const chevronDownSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
const chevronRightSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>'

export const historyCompartment = new Compartment()
export const languageCompartment = new Compartment()
const fileCompartment = new Compartment()

export type EditorFile = { fileName?: string; label?: string }

export const editorFile = Facet.define<EditorFile, EditorFile>({
  combine: (files) => files[0] ?? {},
})

const labelled = EditorView.contentAttributes.compute(
  [editorFile],
  (state): Record<string, string> => {
    const { fileName, label = fileName } = state.facet(editorFile)
    return label ? { 'aria-label': label } : {}
  },
)

export function fileEffects(state: EditorState, file: EditorFile) {
  const current = state.facet(editorFile)
  if (current.fileName === file.fileName && current.label === file.label)
    return []
  return [fileCompartment.reconfigure(editorFile.of(file))]
}

const READ_ONLY = [EditorState.readOnly.of(true), EditorView.editable.of(false)]

const sidePadding = (px: string) =>
  EditorView.theme({
    '&': { '--editor-padding-x': px },
    '.cm-scroller': { paddingLeft: px, paddingRight: px },
    '.cm-scroller:has(> .cm-gutters)': { paddingLeft: '0' },
    '.cm-gutters': { paddingLeft: px },
    '.cm-content': { paddingTop: '0' },
  })
const PADDING = sidePadding('16px')
const COMPACT_PADDING = sidePadding('8px')

const FOLD_GUTTER = foldGutter({
  markerDOM: (open: boolean) => {
    const el = document.createElement('span')
    el.innerHTML = open ? chevronDownSvg : chevronRightSvg
    return el
  },
})

const FOLD_COMMANDS: readonly Command[] = [
  foldCode,
  unfoldCode,
  foldAll,
  unfoldAll,
]

const isFoldBinding = (binding: KeyBinding) =>
  binding.run !== undefined && FOLD_COMMANDS.includes(binding.run)

const EDITING_KEYMAP = vscodeKeymap.filter((binding) => !isFoldBinding(binding))

const FOLDING = [
  codeFolding(),
  keymap.of([...vscodeKeymap.filter(isFoldBinding), ...foldKeymap]),
]

const NUMBERS = [lineNumbers(), highlightActiveLineGutter()]

const RELATIVE_NUMBERS = [
  lineNumbers({
    formatNumber: (n, state) => {
      const caretLine = state.doc.lineAt(state.selection.main.head).number
      return String(n === caretLine ? n : Math.abs(n - caretLine))
    },
  }),
  highlightActiveLineGutter(),
]

const CLOSE_BRACKETS = [closeBrackets(), keymap.of(closeBracketsKeymap)]

const GROWN_HEIGHT = EditorView.theme({
  '&': { height: 'auto', flex: '1 0 auto' },
  '.cm-scroller': { overflowX: 'auto', overflowY: 'hidden' },
})

const CLAMPED_HEIGHT = EditorView.theme({
  '&': { height: '100%' },
  '.cm-scroller': { overflow: 'auto' },
})

const NONE: Extension = []

function numbersFor({ lineNumbers = 'off', compact }: EditorSettings) {
  if (compact || lineNumbers === 'off') return NONE
  return lineNumbers === 'relative' ? RELATIVE_NUMBERS : NUMBERS
}

const slot = (read: (appearance: Appearance) => Extension) => ({
  compartment: new Compartment(),
  read,
})

const numbers = slot(numbersFor)
const foldArrows = slot(({ folding, compact }) =>
  folding && !compact ? FOLD_GUTTER : NONE,
)
const padding = slot(({ compact }) => (compact ? COMPACT_PADDING : PADDING))
const foldKeys = slot(({ folding }) => (folding ? FOLDING : NONE))
const codeTheme = slot(({ colorScheme }) => codeThemeExtension(colorScheme))
const readOnlyState = slot(({ readOnly }) => (readOnly ? READ_ONLY : NONE))
const wrapping = slot(({ lineWrapping }) =>
  lineWrapping ? EditorView.lineWrapping : NONE,
)
const height = slot(({ grow }) => (grow ? GROWN_HEIGHT : CLAMPED_HEIGHT))
const brackets = slot(({ closeBrackets: on = true }) =>
  on ? CLOSE_BRACKETS : NONE,
)

const slots = [
  numbers,
  foldArrows,
  padding,
  foldKeys,
  codeTheme,
  readOnlyState,
  wrapping,
  height,
  brackets,
]

export function settingEffects(state: EditorState, appearance: Appearance) {
  return slots.flatMap(({ compartment, read }) => {
    const current = compartment.get(state)
    const next = read(appearance)
    return current === undefined || current === next
      ? []
      : [compartment.reconfigure(next)]
  })
}

const BASE_THEME = EditorView.theme({
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { paddingBottom: 'var(--editor-padding-bottom, 0)' },
  '.cm-content, .cm-gutters': {
    fontFamily: 'var(--font-ui)',
    fontVariantLigatures: 'none',
  },
  '.cm-gutters': {
    border: 'none',
    backgroundColor: 'transparent',
  },
  '.cm-lineNumbers .cm-gutterElement': {
    fontSize: '12px',
    lineHeight: '1lh',
    display: 'flex',
    justifyContent: 'center',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'transparent !important',
    fontWeight: 'bold',
  },
  '.cm-foldGutter': { marginLeft: '4px', marginRight: '12px' },
  '.cm-foldGutter .cm-gutterElement > span': {
    display: 'flex',
    height: '1lh',
    alignItems: 'center',
  },
})

export function createEditorSetup(
  appearance: Appearance = {},
  {
    fileName,
    label,
    paddingBottom,
    language = NO_LANGUAGE,
    extensions = NONE,
  }: EditorFile & {
    paddingBottom?: string
    language?: Extension
    extensions?: Extension
  } = {},
): Extension {
  const use = ({ compartment, read }: ReturnType<typeof slot>) =>
    compartment.of(read(appearance))
  return [
    use(numbers),
    use(foldArrows),
    use(padding),
    highlightSpecialChars(),
    historyCompartment.of(history()),
    drawSelection(),
    dropCursor(),
    EditorState.allowMultipleSelections.of(true),
    indentOnInput(),
    syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
    bracketMatching(),
    rectangularSelection(),
    crosshairCursor(),
    highlightActiveLine(),
    highlightSelectionMatches(),
    keymap.of(EDITING_KEYMAP),
    use(foldKeys),
    use(codeTheme),
    use(readOnlyState),
    fileCompartment.of(editorFile.of({ fileName, label })),
    labelled,
    use(wrapping),
    use(height),
    BASE_THEME,
    paddingBottom
      ? EditorView.editorAttributes.of({
          style: `--editor-padding-bottom: ${paddingBottom}`,
        })
      : NONE,
    use(brackets),
    languageCompartment.of(language),
    extensions,
  ]
}
