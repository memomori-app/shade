import {
  ensureSyntaxTree,
  foldEffect,
  foldService,
  foldState,
  syntaxTree,
} from '@codemirror/language'
import {
  Prec,
  type EditorState,
  type Extension,
  type StateEffect,
} from '@codemirror/state'
import { EditorView, keymap, ViewPlugin } from '@codemirror/view'
import {
  deleteMarkupBackward,
  insertNewlineContinueMarkupCommand,
  markdown,
  markdownLanguage,
} from '@codemirror/lang-markdown'
import { yamlFrontmatter } from '@codemirror/lang-yaml'
import {
  createEditorSetup,
  type EditorSettings,
} from '@memomori-app/shade/code/lib/codemirror/editor-setup'
import {
  formatKind,
  layoutLineFormat,
} from '@memomori-app/shade/code/lib/codemirror/format'
import {
  tidyContainerLine,
  type Containers,
} from '@memomori-app/charon/containers'
import { matchCodeLanguage } from '@memomori-app/shade/code/lib/codemirror/languages'
import { freshDocument } from '@memomori-app/shade/code/lib/codemirror/sync-annotation'
import { editKeys } from '@memomori-app/shade/markdown/lib/codemirror/edit-commands'
import { layoutWarnings } from '@memomori-app/shade/markdown/lib/codemirror/layout-warnings'
import { layoutSyntax } from '@memomori-app/shade/markdown/lib/codemirror/layout-syntax'
import { toolbarSpace } from '@memomori-app/shade/markdown/lib/codemirror/toolbar-space'

const FENCE_ALIASES: Record<string, string> = {
  d3: 'javascript',
  plot: 'javascript',
}

const MARKUP_KEYS = Prec.high(
  keymap.of([
    {
      key: 'Enter',
      run: insertNewlineContinueMarkupCommand({ nonTightLists: false }),
    },
    { key: 'Backspace', run: deleteMarkupBackward },
  ]),
)

const DEFAULTS: Containers = {}
const languages = new WeakMap<Containers, Extension>()

export function noteLanguageWith(containers = DEFAULTS): Extension {
  const known = languages.get(containers)
  if (known) return known
  const language = yamlFrontmatter({
    content: markdown({
      base: markdownLanguage,
      addKeymap: false,
      extensions: layoutSyntax(containers),
      codeLanguages: (info) => matchCodeLanguage(FENCE_ALIASES[info] || info),
    }),
  })
  const extension = [MARKUP_KEYS, language]
  languages.set(containers, extension)
  return extension
}

export const noteLanguage = noteLanguageWith()

const EDIT_KEYS = Prec.high(
  EditorView.domEventHandlers({
    keydown: (event, view) =>
      editKeys.some(({ any }) => any?.(view, event) ?? false),
  }),
)

const LINE_HEIGHT = EditorView.theme({ '.cm-scroller': { lineHeight: '1.6' } })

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

const FRONTMATTER_FOLD = foldService.of((state, from) =>
  state.doc.lineAt(from).number === 1 ? frontmatterRange(state) : null,
)

const FOLD_PARSE_BUDGET_MS = 500

const FOLD_DEFAULTS = ViewPlugin.define((view) => {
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

export const noteExtensions = (
  extensions: Extension = [],
  containers?: Containers,
): Extension => [
  EDIT_KEYS,
  LINE_HEIGHT,
  formatKind.of('markdown'),
  layoutLineFormat.of(tidyContainerLine),
  extensions,
  toolbarSpace,
  layoutWarnings(containers),
  FRONTMATTER_FOLD,
  FOLD_DEFAULTS,
]

export function createMarkdownSetup(
  settings: EditorSettings = {},
  {
    containers,
    extensions,
    ...options
  }: { containers?: Containers } & Omit<
    NonNullable<Parameters<typeof createEditorSetup>[1]>,
    'language'
  > = {},
): Extension {
  return createEditorSetup(settings, {
    ...options,
    language: noteLanguageWith(containers),
    extensions: noteExtensions(extensions, containers),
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
  if (!state.field(foldState, false)) return
  const effects: StateEffect<unknown>[] = []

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
