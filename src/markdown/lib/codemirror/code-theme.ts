import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { Compartment, Prec, type Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { getColorScheme } from '@memomori-app/shade/core/lib/theme'

export const codeThemeCompartment = new Compartment()

const highlightStyle = HighlightStyle.define([
  {
    tag: [tags.meta, tags.processingInstruction],
    color: 'var(--charon-code-meta)',
  },
  { tag: tags.comment, color: 'var(--charon-code-comment)' },
  { tag: tags.quote, color: 'var(--charon-code-comment)' },
  { tag: tags.keyword, color: 'var(--charon-code-keyword)' },
  { tag: tags.tagName, color: 'var(--charon-code-tag)' },
  {
    tag: [tags.typeName, tags.className, tags.namespace],
    color: 'var(--charon-code-type)',
  },
  { tag: tags.propertyName, color: 'var(--charon-code-property)' },
  { tag: tags.attributeName, color: 'var(--charon-code-attr)' },
  {
    tag: [
      tags.function(tags.variableName),
      tags.function(tags.propertyName),
      tags.macroName,
    ],
    color: 'var(--charon-code-function)',
  },
  {
    tag: tags.special(tags.variableName),
    color: 'var(--charon-code-variable)',
  },
  { tag: tags.number, color: 'var(--charon-code-number)' },
  {
    tag: [tags.bool, tags.null, tags.atom, tags.unit],
    color: 'var(--charon-code-literal)',
  },
  {
    tag: [tags.string, tags.regexp, tags.escape],
    color: 'var(--charon-code-string)',
  },
  { tag: tags.inserted, color: 'var(--charon-code-inserted)' },
  { tag: tags.deleted, color: 'var(--charon-code-deleted)' },
  { tag: tags.invalid, color: 'var(--theme-danger)' },
  {
    tag: [tags.heading, tags.strong],
    color: 'var(--charon-code-heading)',
    fontWeight: 'bold',
  },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: tags.url, color: 'var(--charon-code-link)' },
  {
    tag: tags.link,
    color: 'var(--charon-code-link)',
    textDecoration: 'underline',
  },
  { tag: tags.strikethrough, textDecoration: 'line-through' },
])

const lightTheme = createCodeThemeExtension(false)
const darkTheme = createCodeThemeExtension(true)

export function codeThemeExtension(colorScheme = getColorScheme()): Extension {
  return colorScheme === 'dark' ? darkTheme : lightTheme
}

function createCodeThemeExtension(dark: boolean): Extension {
  return [
    syntaxHighlighting(highlightStyle),
    EditorView.theme(
      {
        '&': {
          backgroundColor: 'var(--theme-surface)',
          color: 'var(--charon-code-foreground)',
        },
        '.cm-gutters': {
          backgroundColor: 'var(--theme-surface)',
          color: 'var(--theme-faint)',
        },
        '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, & .cm-content ::selection':
          { backgroundColor: 'var(--theme-selected-surface)' },
        '.cm-selectionMatch': {
          backgroundColor:
            'color-mix(in srgb, var(--theme-tint) 10%, transparent)',
        },
      },
      { dark },
    ),
    Prec.high(
      EditorView.theme({
        '.cm-lineNumbers .cm-activeLineGutter': {
          color: 'var(--theme-foreground)',
        },
        '.cm-activeLine': {
          backgroundColor:
            'color-mix(in srgb, var(--theme-tint) 5%, transparent)',
        },
        '.cm-cursor, .cm-dropCursor': {
          borderLeftColor: 'var(--theme-foreground)',
        },
      }),
    ),
  ]
}
