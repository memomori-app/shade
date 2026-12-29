import { freshDocument } from '@memomori-app/shade/markdown/lib/codemirror/sync-annotation'
import {
  EditorView,
  ViewPlugin,
  keymap,
  lineNumbers,
  highlightActiveLineGutter,
  highlightSpecialChars,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
  highlightActiveLine,
  type Command,
  type KeyBinding,
} from '@codemirror/view'
import {
  EditorState,
  Compartment,
  Prec,
  type Extension,
} from '@codemirror/state'
import type { EditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import {
  codeFolding,
  ensureSyntaxTree,
  foldAll,
  foldCode,
  foldGutter,
  foldKeymap,
  foldEffect,
  foldService,
  syntaxTree,
  unfoldAll,
  unfoldCode,
  indentOnInput,
  syntaxHighlighting,
  defaultHighlightStyle,
  bracketMatching,
} from '@codemirror/language'
import { history } from '@codemirror/commands'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { highlightSelectionMatches } from '@codemirror/search'
import { vscodeKeymap } from '@replit/codemirror-vscode-keymap'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { yamlFrontmatter } from '@codemirror/lang-yaml'
import { vim } from '@replit/codemirror-vim'
import {
  codeThemeCompartment,
  codeThemeExtension,
} from '@memomori-app/shade/markdown/lib/codemirror/code-theme'
import {
  formatTargetCompartment,
  formatDocumentCommand,
} from '@memomori-app/shade/markdown/lib/codemirror/format'
import { matchCodeLanguage } from '@memomori-app/shade/markdown/lib/codemirror/languages'
import { editKeys } from '@memomori-app/shade/markdown/lib/codemirror/edit-commands'
import { toolbarSpace } from '@memomori-app/shade/markdown/lib/codemirror/toolbar-space'
import { cmBinding } from '@memomori-app/shade/markdown/lib/component-shortcuts'

const chevronDownSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
const chevronRightSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>'

export const historyCompartment = new Compartment()
const vimCompartment = new Compartment()
export const gutterCompartment = new Compartment()
const lineNumbersCompartment = new Compartment()
export const liveUpdateCompartment = new Compartment()
const autoCloseTagCompartment = new Compartment()
export const persistCompartment = new Compartment()
export const liveDocCompartment = new Compartment()
const readOnlyCompartment = new Compartment()
const editableCompartment = new Compartment()
const editorLabelCompartment = new Compartment()
const contentPaddingCompartment = new Compartment()
const lineWrappingCompartment = new Compartment()
export const foldingCompartment = new Compartment()
export const formatLockCompartment = new Compartment()
export const heightCompartment = new Compartment()

function editorReadOnlyExtension(readOnly: boolean): Extension {
  return EditorState.readOnly.of(readOnly)
}

function editorEditableExtension(readOnly: boolean): Extension {
  return EditorView.editable.of(!readOnly)
}

export function createReadOnlyReconfigureEffects(readOnly: boolean) {
  return [
    readOnlyCompartment.reconfigure(editorReadOnlyExtension(readOnly)),
    editableCompartment.reconfigure(editorEditableExtension(readOnly)),
  ]
}

export function labelEditor(label: string) {
  return editorLabelCompartment.reconfigure(
    EditorView.contentAttributes.of({ 'aria-label': label }),
  )
}

function contentPaddingExtension(mobile = false): Extension {
  const px = mobile ? '8px' : '16px'
  return EditorView.theme({
    '&': { '--editor-padding-x': px },
    '.cm-scroller': { paddingLeft: px, paddingRight: px },
    '.cm-scroller:has(> .cm-gutters)': { paddingLeft: '0' },
    '.cm-gutters': { paddingLeft: px },
    '.cm-content': { paddingTop: '0' },
  })
}

export function gutterExtension(show: boolean): Extension {
  if (!show) return []
  return foldGutter({
    markerDOM: (open: boolean) => {
      const el = document.createElement('span')
      el.innerHTML = open ? chevronDownSvg : chevronRightSvg
      return el
    },
  })
}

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

export function foldingExtension(enabled: boolean): Extension {
  return enabled ? FOLDING : []
}

export function lineNumbersExtension(
  lineNumber: boolean,
  relativeNumber: boolean,
): Extension {
  if (!lineNumber) return []
  return [
    lineNumbers({
      formatNumber: relativeNumber
        ? (n, state) => {
            const cursorLine = state.doc.lineAt(
              state.selection.main.head,
            ).number
            return n === cursorLine
              ? String(n)
              : String(Math.abs(n - cursorLine))
          }
        : undefined,
    }),
    highlightActiveLineGutter(),
  ]
}

const GROWN_HEIGHT = EditorView.theme({
  '&': { height: 'auto', flex: '1 0 auto' },
  '.cm-scroller': { overflowX: 'auto', overflowY: 'hidden' },
})

const CLAMPED_HEIGHT = EditorView.theme({
  '&': { height: '100%' },
  '.cm-scroller': { overflow: 'auto' },
})

export function editorHeightExtension(grow: boolean): Extension {
  return grow ? GROWN_HEIGHT : CLAMPED_HEIGHT
}

function editorBaseTheme(contentPaddingBottom?: string): Extension {
  return EditorView.theme({
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': {
      ...(contentPaddingBottom && { paddingBottom: contentPaddingBottom }),
    },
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
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'transparent !important',
      fontWeight: 'bold',
    },
    '.cm-foldGutter': { marginLeft: '4px', marginRight: '12px' },
    '.cm-foldGutter .cm-gutterElement': {
      display: 'flex',
      alignItems: 'center',
    },
  })
}

export function createBaseExtensions(
  preferences: EditorPreferences,
  {
    contentPaddingBottom,
    readOnly = false,
    mobile = false,
    grow = false,
    commandKeys = [],
  }: {
    contentPaddingBottom?: string
    readOnly?: boolean
    mobile?: boolean
    grow?: boolean
    commandKeys?: readonly KeyBinding[]
  } = {},
): Extension[] {
  return [
    vimCompartment.of(preferences.vimMode ? vim() : []),
    EditorView.domEventHandlers({
      keydown: (event, view) =>
        commandKeys.some(({ any }) => any?.(view, event)),
    }),
    Prec.highest(
      EditorView.theme({
        '.cm-fat-cursor': {
          background: 'var(--theme-sync) !important',
          color: 'var(--theme-on-sync) !important',
        },
        '&:not(.cm-focused) .cm-fat-cursor': {
          background: 'none !important',
          outline: 'solid 1px var(--theme-sync) !important',
          color: 'transparent !important',
        },
      }),
    ),
    lineNumbersCompartment.of(
      lineNumbersExtension(preferences.lineNumber, preferences.relativeNumber),
    ),
    gutterCompartment.of(gutterExtension(preferences.gutter)),
    contentPaddingCompartment.of(contentPaddingExtension(mobile)),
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
    keymap.of([...EDITING_KEYMAP, cmBinding('format', formatDocumentCommand)]),
    foldingCompartment.of(foldingExtension(preferences.gutter)),
    formatTargetCompartment.of([]),
    codeThemeCompartment.of(codeThemeExtension()),
    persistCompartment.of([]),
    liveDocCompartment.of([]),
    Prec.highest(formatLockCompartment.of([])),
    readOnlyCompartment.of(editorReadOnlyExtension(readOnly)),
    editableCompartment.of(editorEditableExtension(readOnly)),
    editorLabelCompartment.of([]),
    lineWrappingCompartment.of(
      preferences.lineWrapping ? EditorView.lineWrapping : [],
    ),
    heightCompartment.of(editorHeightExtension(grow)),
    editorBaseTheme(contentPaddingBottom),
  ]
}

export function createExtensions(
  preferences: EditorPreferences,
  {
    contentPaddingBottom,
    extensions = [],
    readOnly = false,
    mobile = false,
    grow = false,
  }: {
    contentPaddingBottom?: string
    extensions?: Extension[]
    readOnly?: boolean
    mobile?: boolean
    grow?: boolean
  } = {},
): Extension[] {
  return [
    ...createBaseExtensions(preferences, {
      contentPaddingBottom,
      readOnly,
      mobile,
      grow,
      commandKeys: editKeys,
    }),
    EditorView.theme({
      '.cm-scroller': { lineHeight: '1.6' },
    }),
    autoCloseTagCompartment.of(
      preferences.autoCloseTag ? autoCloseTagExtension() : [],
    ),
    // Without this, plain CommonMark reads the opening `---` as a thematic
    // break and the closing one as a setext underline, so the whole block
    // highlights as a heading.
    yamlFrontmatter({
      content: markdown({
        base: markdownLanguage,
        codeLanguages: (info) => {
          const aliases: Record<string, string> = {
            d3: 'javascript',
            plot: 'javascript',
          }
          return matchCodeLanguage(aliases[info] || info)
        },
      }),
    }),
    liveUpdateCompartment.of([]),
    ...extensions,
    toolbarSpace,
    frontmatterFoldService(),
    foldDefaults(),
  ]
}

export function preferenceEffects(
  preferences: EditorPreferences,
  {
    foldable = preferences.gutter,
    mobile = false,
  }: { foldable?: boolean; mobile?: boolean } = {},
) {
  return [
    vimCompartment.reconfigure(preferences.vimMode ? vim() : []),
    gutterCompartment.reconfigure(gutterExtension(preferences.gutter)),
    foldingCompartment.reconfigure(foldingExtension(foldable)),
    contentPaddingCompartment.reconfigure(contentPaddingExtension(mobile)),
    lineNumbersCompartment.reconfigure(
      lineNumbersExtension(preferences.lineNumber, preferences.relativeNumber),
    ),
    autoCloseTagCompartment.reconfigure(
      preferences.autoCloseTag ? autoCloseTagExtension() : [],
    ),
    lineWrappingCompartment.reconfigure(
      preferences.lineWrapping ? EditorView.lineWrapping : [],
    ),
  ]
}

export function autoCloseTagExtension(): Extension {
  return [closeBrackets(), keymap.of(closeBracketsKeymap)]
}

function frontmatterRange(
  state: EditorState,
): { from: number; to: number } | null {
  const first = state.doc.line(1)
  if (first.text !== '---') return null
  for (let i = 2; i <= state.doc.lines; i++) {
    const line = state.doc.line(i)
    if (line.text === '---') return { from: first.to, to: line.to }
  }
  return null
}

function frontmatterFoldService(): Extension {
  return foldService.of((state, from, _to) => {
    if (state.doc.lineAt(from).number !== 1) return null
    return frontmatterRange(state)
  })
}

const FOLD_PARSE_BUDGET_MS = 500

function foldDefaults(): Extension {
  return ViewPlugin.define((view) => {
    let frame = 0
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => foldDefaultBlocks(view))
    }
    schedule()
    return {
      update(update) {
        const fresh = update.transactions.some((transaction) =>
          transaction.effects.some((effect) => effect.is(freshDocument)),
        )
        if (fresh) schedule()
      },
      destroy: () => cancelAnimationFrame(frame),
    }
  })
}

function tagDelta(text: string, tag: string): number {
  let delta = 0
  let pos = 0
  while ((pos = text.indexOf(`<${tag}`, pos)) !== -1) {
    const after = text[pos + tag.length + 1]
    if (after === undefined || after === '>' || /\s/.test(after)) delta++
    pos += tag.length + 1
  }
  pos = 0
  while ((pos = text.indexOf(`</${tag}`, pos)) !== -1) {
    delta--
    pos += tag.length + 2
  }
  return delta
}

function htmlBlockFolds(state: EditorState, from: number, to: number) {
  const effects = []
  const firstLine = state.doc.lineAt(from).number
  const lastLine = state.doc.lineAt(to).number

  for (let i = firstLine; i <= lastLine; i++) {
    const line = state.doc.line(i)
    const openMatch = line.text.trim().match(/^<([a-zA-Z][a-zA-Z0-9]*)[\s>]/)
    if (!openMatch) continue
    const tag = openMatch[1]
    let depth = 0
    for (let j = i; j <= lastLine; j++) {
      depth += tagDelta(state.doc.line(j).text, tag)
      if (depth !== 0) continue
      if (j > i) {
        effects.push(foldEffect.of({ from: line.to, to: state.doc.line(j).to }))
        i = j
      }
      break
    }
  }
  return effects
}

const HTML_LINE_RE =
  /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)*<[a-zA-Z][a-zA-Z0-9]*[\s>]/m

export function foldDefaultBlocks(view: EditorView) {
  const { state } = view
  const effects = []

  const frontmatter = frontmatterRange(state)
  if (frontmatter) effects.push(foldEffect.of(frontmatter))

  const tree = HTML_LINE_RE.test(state.doc.toString())
    ? (ensureSyntaxTree(state, state.doc.length, FOLD_PARSE_BUDGET_MS) ??
      syntaxTree(state))
    : null
  tree?.iterate({
    enter: (node) => {
      if (node.name !== 'HTMLBlock') return true
      effects.push(...htmlBlockFolds(state, node.from, node.to))
      return false
    },
  })

  if (effects.length) {
    view.dispatch({ effects })
  }
}
