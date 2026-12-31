import { EditorView } from '@codemirror/view'

export const ROW_HANDLE = 14
export const HANDLE_GAP = 2
export const TIGHT_HANDLE = 8
export const ADD_WIDTH = 16

export const liveTheme = EditorView.theme({
  '.cm-gutters': { display: 'none' },
  '.cm-scroller:has(> .cm-gutters)': {
    paddingLeft: 'var(--editor-padding-x)',
  },
  '.cm-activeLine': { backgroundColor: 'transparent' },
  '.cm-content': { color: 'var(--charon-body)', minWidth: '0' },
  '.cm-scroller': { lineHeight: '1.75' },
  '.cm-line': { paddingLeft: '0', paddingRight: '0' },
  '.cm-live-heading': {
    color: 'var(--charon-headings)',
    fontWeight: '600',
    lineHeight: '1.4',
    paddingTop: '0.8em',
    paddingBottom: '0.3em',
  },
  '.cm-line.cm-live-heading *': { color: 'inherit', fontWeight: 'inherit' },
  '.cm-live-row-head *': { color: 'inherit' },
  '.cm-live-h1': { fontSize: '2.25em', fontWeight: '800', lineHeight: '1.2' },
  '.cm-live-h2': { fontSize: '1.5em', fontWeight: '700' },
  '.cm-live-h3': { fontSize: '1.25em' },
  '.cm-line:first-child.cm-live-heading': { paddingTop: '0' },
  '.cm-line.cm-live-quote': {
    paddingLeft: '1em',
    borderLeft: '0.25rem solid var(--charon-quote-borders)',
    color: 'var(--charon-quotes)',
    fontStyle: 'italic',
  },
  '.cm-line.cm-live-quote *': { color: 'inherit' },
  '.cm-live-strong, .cm-live-strong *': {
    color: 'var(--charon-bold)',
    fontWeight: '600',
  },
  '.cm-live-em, .cm-live-em *': {
    color: 'var(--charon-body)',
    fontStyle: 'italic',
  },
  '.cm-live-mark, .cm-live-mark *': {
    color: 'var(--charon-mark, MarkText)',
    backgroundColor: 'var(--charon-mark-background, Mark)',
  },
  '.cm-live-ins': { textDecoration: 'underline' },
  '.cm-live-strike': { textDecoration: 'line-through' },
  '.cm-live-sub': { verticalAlign: 'sub', fontSize: '0.75em' },
  '.cm-live-sup': { verticalAlign: 'super', fontSize: '0.75em' },
  '.cm-live-footnote': {
    verticalAlign: 'super',
    fontSize: '0.75em',
    cursor: 'pointer',
    color: 'var(--charon-links)',
  },
  '.cm-live-inline-code': {
    padding: '0.2em 0.4em',
    borderRadius: '6px',
    fontSize: '0.875em',
    backgroundColor: 'var(--charon-code-inline-background)',
  },
  '.cm-live-inline-code, .cm-live-inline-code *': {
    color: 'var(--charon-code)',
  },
  '.cm-live-unbroken': { whiteSpace: 'nowrap' },
  '.cm-live-link': { cursor: 'pointer', fontWeight: '500' },
  '.cm-live-link, .cm-live-link *': {
    color: 'var(--charon-links)',
    textDecoration: 'underline',
  },
  '.cm-live-link.cm-live-tag': { fontWeight: 'inherit' },
  '.cm-live-link.cm-live-tag, .cm-live-link.cm-live-tag *': {
    color: 'var(--charon-tag)',
    textDecoration: 'none',
  },
  '.cm-live-link.cm-live-tag:hover, .cm-live-link.cm-live-tag:hover *': {
    textDecoration: 'underline',
  },
  '.cm-live-link.cm-live-broken, .cm-live-link.cm-live-broken *': {
    color: 'var(--charon-wiki-broken)',
  },
  '.cm-live-link.cm-live-ambiguous, .cm-live-link.cm-live-ambiguous *': {
    color: 'var(--charon-wiki-ambiguous)',
  },
  '.cm-live-bullet, .cm-live-counter, .cm-live-counter *': {
    color: 'var(--charon-counters)',
  },
  '.cm-live-checkbox': { verticalAlign: 'middle' },
  '.cm-live-rule': {
    display: 'inline-block',
    width: '100%',
    verticalAlign: 'middle',
    borderTop: '1px solid var(--charon-hr)',
  },
  '.cm-line.cm-live-code': {
    paddingLeft: '1.25em',
    paddingRight: '1.25em',
    fontSize: '0.875em',
    backgroundColor: 'var(--charon-code-background)',
  },
  '.cm-live-block': {
    display: 'flow-root',
    cursor: 'text',
    whiteSpace: 'normal',
  },
  '.cm-live-block .charon > *, .cm-live-block .charon img, .cm-live-drawn .charon > *':
    {
      marginTop: '0',
      marginBottom: '0',
    },
  '.cm-live-block a': { cursor: 'pointer' },
  '.cm-live-table-scroll': {
    marginInline: '-0.5em',
    paddingInline: '0.5em',
    overflowX: 'auto',
  },
  '.cm-live-table': {
    display: 'table',
    borderCollapse: 'collapse',
    fontSize: '0.875em',
    lineHeight: '1.7142857',
  },
  '.cm-line.cm-live-row': { display: 'table-row', position: 'relative' },
  '.cm-live-row > :not(.cm-live-cell)': {
    position: 'absolute',
    top: '0',
    height: '100%',
  },
  '.cm-live-row-head': { borderBottom: '1px solid var(--charon-th-borders)' },
  '.cm-live-row-body:not(:last-child)': {
    borderBottom: '1px solid var(--charon-td-borders)',
  },
  '.cm-live-cell': {
    display: 'table-cell',
    position: 'relative',
    height: 'calc(1lh + 1.1428572em)',
    minWidth: '2.5em',
    boxSizing: 'border-box',
    padding: '0.5714286em',
    verticalAlign: 'top',
    overflowWrap: 'normal',
    wordBreak: 'normal',
    cursor: 'text',
  },
  '.cm-live-cell .cm-live-drawn:has(.embed-container), .cm-live-cell .cm-live-drawn:has(img)':
    {
      display: 'inline-block',
      maxWidth: '100%',
      verticalAlign: 'top',
      whiteSpace: 'normal',
    },
  '.cm-live-cell .embed-container, .cm-live-cell .cm-live-drawn img': {
    marginBlock: '0',
  },
  '.cm-live-cell .embed-container > :first-child': { marginTop: '0' },
  '.cm-live-cell .embed-container > :last-child': { marginBottom: '0' },
  '.cm-live-cell-first': { paddingInlineStart: '0' },
  '.cm-live-row-head .cm-live-cell': {
    height: 'calc(1lh + 0.5714286em)',
    paddingTop: '0',
    color: 'var(--charon-headings)',
    fontWeight: '600',
    verticalAlign: 'bottom',
    whiteSpace: 'pre',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  '.cm-live-cell-picked': {
    backgroundColor: 'var(--theme-selected-surface)',
  },
  '&.cm-live-selects-in-cells .cm-selectionLayer:not(.cm-live-cell-selection) > .cm-selectionBackground, &.cm-live-picks-cells .cm-selectionLayer, &.cm-live-picks-cells .cm-cursorLayer, &.cm-live-caret-clipped .cm-cursorLayer':
    { display: 'none' },
  '.cm-live-table-controls': {
    position: 'absolute',
    insetInlineStart: '0',
    top: '0',
    width: '0',
    height: '0',
    zIndex: '1',
  },
  '.cm-live-table-control': {
    position: 'absolute',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0',
    borderRadius: '4px',
    color: 'var(--charon-counters)',
    cursor: 'pointer',
    touchAction: 'manipulation',
  },
  '.cm-live-table-control::before': {
    content: '""',
    position: 'absolute',
    inset: '-4px',
  },
  '.cm-live-table-control:hover': {
    color: 'var(--charon-body)',
    backgroundColor: 'var(--theme-surface-hover)',
  },
  '.cm-live-table-row-handle, .cm-live-table-column-handle': {
    border: '1px solid var(--theme-line)',
    backgroundColor: 'var(--theme-surface)',
  },
  '.cm-live-table-row-handle': {
    width: `${ROW_HANDLE}px`,
    height: '22px',
    transform: `translate(calc(-100% - ${HANDLE_GAP}px), -50%)`,
  },
  '.cm-live-table-column-handle': {
    width: '22px',
    height: '14px',
    transform: 'translate(-50%, calc(-100% - 2px))',
  },
  '.cm-live-table-add-row': { height: '16px', marginTop: '3px' },
  '.cm-live-table-add-column': { width: `${ADD_WIDTH}px` },
  '@media (pointer: coarse)': {
    '.cm-live-table-row-handle': { height: '30px' },
    '.cm-live-table-column-handle': { width: '34px', height: '20px' },
    '.cm-live-table-add-row': { height: '24px' },
  },
  '.cm-live-table-row-handle.cm-live-table-row-handle-tight': {
    width: `${TIGHT_HANDLE}px`,
    border: '0',
    borderRadius: '0 4px 4px 0',
    backgroundColor: 'var(--theme-surface-hover)',
    transform: 'translate(-100%, -50%)',
  },
  '.cm-live-table-row-handle-tight::before': { inset: '-6px -10px -6px 0' },
  '.cm-live-table-row-handle-tight svg': { flexShrink: '0' },
  '.cm-live-cell-center': { textAlign: 'center' },
  '.cm-live-cell-right': { textAlign: 'right' },
  '&.cm-focused .cm-live-cell-active::after': {
    content: '""',
    position: 'absolute',
    inset: '1px 0',
    borderRadius: '4px',
    boxShadow: 'inset 0 0 0 1.5px var(--theme-selected)',
    pointerEvents: 'none',
  },
  '&.cm-focused .cm-live-cell-first.cm-live-cell-active::after': {
    insetInlineStart: '-0.5em',
  },
  '&.cm-focused .cm-live-row-head .cm-live-cell-active::after': {
    top: '-2px',
  },
  '.cm-line.cm-live-frontmatter': {
    '--live-ink': 'var(--charon-counters)',
    fontSize: '0.875em',
  },
  '.cm-line.cm-live-frontmatter-broken': {
    '--live-ink': 'var(--theme-danger)',
  },
  '.cm-line.cm-live-frontmatter, .cm-line.cm-live-frontmatter *': {
    color: 'var(--live-ink)',
  },
  '.cm-live-property-value, .cm-live-property-item': {
    '--live-ink': 'var(--charon-body)',
  },
  '.cm-live-frontmatter .cm-live-link': { '--live-ink': 'var(--charon-links)' },
  '.cm-line.cm-live-property-key-line': {
    paddingLeft: '10em',
    textIndent: '-10em',
  },
  '.cm-line.cm-live-property-dash-line': { paddingLeft: '10em' },
  '.cm-live-property-key': {
    display: 'inline-block',
    boxSizing: 'border-box',
    minWidth: '10em',
    paddingRight: '1em',
    textIndent: '0',
  },
  '.cm-live-frontmatter .cm-live-checkbox': { marginBlock: '0' },
  '.cm-live-property-item': {
    marginRight: '0.4em',
    padding: '0 0.4em',
    borderRadius: '6px',
    backgroundColor: 'var(--charon-code-inline-background)',
  },
  '&.cm-live-opens-properties .cm-live-property-item': { cursor: 'pointer' },
  '&.cm-live-opens-properties .cm-live-property-item:hover': {
    textDecoration: 'underline',
  },
})
