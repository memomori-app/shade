import { EditorView } from '@codemirror/view'

const LIVE = '.cm-live-layout'
const EDITED_FRAME = `${LIVE}-frame:not(:has(> ${LIVE}:not(${LIVE}-active)))`

export const layoutTheme = EditorView.theme({
  [LIVE]: {
    position: 'relative',
    display: 'flow-root',
    whiteSpace: 'normal',
    cursor: 'text',
  },
  [`${LIVE} .charon, ${LIVE}.charon`]: { fontSize: 'inherit' },
  [`${LIVE}-stage`]: {
    position: 'absolute',
    fontFamily: 'var(--font-ui)',
    fontVariantLigatures: 'none',
  },
  [`${LIVE}-active > ${LIVE}-drawn`]: {
    position: 'absolute',
    insetInline: '0',
    top: '0',
  },
  [`${LIVE}-drawn ${LIVE}-block`]: { marginBlock: '0' },
  [`${LIVE}-drawn ${LIVE}-flow > :is(${LIVE}-block, .cm-live-slot):not(.cm-live-slot-gap) ~ :is(${LIVE}-block, .cm-live-slot):not(.cm-live-slot-gap)`]:
    { marginTop: '1.75em' },
  [EDITED_FRAME]: {
    paddingLeft: 'var(--live-hole-left)',
    paddingRight: 'var(--live-hole-right)',
  },
  [`${EDITED_FRAME} > ${LIVE}`]: {
    marginLeft: 'calc(-1 * var(--live-hole-left, 0px))',
    marginRight: 'calc(-1 * var(--live-hole-right, 0px))',
  },
  [`${LIVE}-frame > :not(${LIVE}, ${LIVE}-rest)`]: {
    position: 'relative',
    zIndex: '1',
  },
  '.cm-live-slot': { minHeight: '1.75em', position: 'relative' },
  '.cm-live-slot-gap': { minHeight: '0', height: '0' },
  '.cm-live-slot-waiting': {
    position: 'absolute',
    inset: '0 0 auto',
    visibility: 'hidden',
  },
  '.cm-live-slot-drawn .charon': { lineHeight: '1.75' },
  '.cm-live-slot-drawn .charon > *': { marginBlock: '0' },
  '.cm-live-slot-drawn .charon > * + *': { marginTop: '1.75em' },
  '.cm-live-slot-drawn .charon > :is(h1, h2, h3, h4, h5, h6)': {
    lineHeight: '1.4',
    paddingTop: '0.8em',
    paddingBottom: '0.3em',
    marginTop: '0',
  },
  '.cm-live-slot-drawn .charon > h1': { lineHeight: '1.2' },
  '.cm-live-slot-drawn .charon > :is(h1, h2, h3, h4, h5, h6):first-child': {
    paddingTop: '0',
  },
  '.cm-live-slot-mirror': {
    height: '0',
    overflow: 'hidden',
    visibility: 'hidden',
    paddingInlineEnd: '2px',
    whiteSpace: 'break-spaces',
  },
  '.cm-live-hole:has(> .cm-live-slot-mirror)': { marginInlineEnd: '-2px' },
  '.cm-live-slot-drawn .charon > :is(table, pre)': { fontSize: '0.875em' },
  '.cm-live-slot-drawn .charon > * + :is(table, pre)': { marginTop: '2em' },
  '.cm-live-slot-drawn :is(ul, ol)': {
    padding: '0',
    listStylePosition: 'inside',
  },
  '.cm-live-slot-drawn li': { margin: '0', padding: '0' },
  '.cm-live-slot-drawn input[type="checkbox"]': {
    pointerEvents: 'none',
    margin: '0',
    marginInlineEnd: '1px',
    verticalAlign: 'middle',
  },
  '.cm-live-slot-drawn li :is(ul, ol)': {
    margin: '0',
    paddingInlineStart: '2ch',
  },
  '.cm-live-slot-drawn ul': { listStyle: 'none' },
  '.cm-live-slot-drawn ul > li:not(.task-list-item)::before': {
    content: '"• "',
    color: 'var(--charon-counters)',
  },
  '.cm-live-slot-drawn li > p': { margin: '0' },
  '.cm-live-slot-drawn li > p:first-child': { display: 'inline' },
  '.cm-live-slot-drawn li:has(> p) + li': { marginTop: '1.75em' },
  [`${LIVE}-frame > ${LIVE} + .cm-live-heading`]: { paddingTop: '0' },
  '.cm-live-slot-drawn a': { cursor: 'pointer' },
  [`&:not(.cm-live-locked) ${LIVE}-active .cm-live-slot-empty:not(.cm-live-hole)`]:
    {
      borderRadius: '6px',
      outline: '1px dashed var(--charon-th-borders)',
      outlineOffset: '4px',
    },
  [`&.cm-focused :is(.layout-column, .layout-stack > .layout-item):has(> .cm-live-hole)`]:
    {
      borderRadius: '2px',
      outline: '1px solid var(--theme-line-strong)',
      outlineOffset: '7px',
    },
  [`${LIVE} .layout-slider[data-height]:has(.cm-live-hole) > .layout-cells`]: {
    height: 'auto',
  },
  [`${LIVE} [data-toggle], ${LIVE} .cm-live-title`]: { cursor: 'pointer' },
  '.cm-live-title': { cursor: 'text', minWidth: '1ch' },
  '.cm-live-title[contenteditable]': {
    outline: 'none',
    borderRadius: '2px',
    boxShadow: '0 1px 0 var(--theme-primary)',
  },
  [`${LIVE}-warning`]: {
    display: 'block',
    maxWidth: 'calc(100% - 4rem)',
    paddingBottom: '8px',
    color: 'var(--theme-warning)',
    fontSize: '0.75rem',
    lineHeight: '1.5rem',
    textAlign: 'left',
    cursor: 'pointer',
  },
  [`${LIVE}-tools`]: {
    position: 'absolute',
    zIndex: '2',
    display: 'flex',
    gap: '2px',
    padding: '1px',
    border: '1px solid var(--theme-line)',
    borderRadius: '6px',
    backgroundColor: 'var(--theme-surface)',
    transform: 'translateX(-100%)',
  },
  [`${LIVE}-tool`]: {
    display: 'grid',
    placeItems: 'center',
    width: '22px',
    height: '20px',
    borderRadius: '4px',
    color: 'var(--charon-counters)',
    cursor: 'pointer',
    touchAction: 'manipulation',
  },
  [`${LIVE}-tool[hidden]`]: { display: 'none' },
  [`${LIVE}-tool:hover`]: {
    color: 'var(--charon-body)',
    backgroundColor: 'var(--theme-surface-hover)',
  },
  '@media (pointer: coarse)': {
    [`${LIVE}-tool`]: { width: '36px', height: '30px' },
  },
})
