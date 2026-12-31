import type { ComponentType } from 'react'
import type { MDXComponents } from 'mdx/types'
import type { Heading, Uses } from '../headings.ts'
import { loadCode, loadExample, loadProps, once } from './load.ts'

type Body = ComponentType<{ components: MDXComponents }>

export type Page = {
  path: string
  file: string
  title: string
  description: string
}

const page = (file: string, title: string, description: string): Page => ({
  path: file === 'introduction' ? '/' : `/${file}`,
  file,
  title,
  description,
})

export const sections: { title: string; pages: Page[] }[] = [
  {
    title: 'Start',
    pages: [
      page(
        'introduction',
        'Shade',
        'A design system for notes, files and editors. Try its React components here and copy the code you need.',
      ),
      page('installation', 'Installation', 'Add Shade to a React app.'),
    ],
  },
  {
    title: 'Core',
    pages: [
      page(
        'core/activity-heatmap',
        'Activity heatmap',
        'Shows how much happened on each day of a year.',
      ),
      page(
        'core/banner',
        'Banner',
        'Tells people about a problem that touches the whole page.',
      ),
      page(
        'core/breadcrumbs',
        'Breadcrumbs',
        'Shows where a page is, with a link to each folder above it.',
      ),
      page('core/button', 'Button', 'Runs an action, or opens a link.'),
      page(
        'core/checkbox',
        'Checkbox',
        'Picks one thing, or many from a list.',
      ),
      page(
        'core/choice-group',
        'Choice group',
        'Picks one answer from a few, all in sight.',
      ),
      page(
        'core/copy-button',
        'Copy button',
        'Copies a piece of text, then shows a check.',
      ),
      page(
        'core/dialog',
        'Dialog',
        'Asks for something over the page. On a phone it rises from the bottom.',
      ),
      page('core/emoji-picker', 'Emoji picker', 'Finds and picks an emoji.'),
      page(
        'core/error-boundary',
        'Error boundary',
        'Keeps the rest of the page alive when one part breaks.',
      ),
      page(
        'core/find-bar',
        'Find bar',
        'Finds words in a page, a PDF or a note.',
      ),
      page(
        'core/floating-button',
        'Floating button',
        'Stays in the corner of the screen, for the thing people do most.',
      ),
      page(
        'core/hover-card',
        'Hover card',
        'Shows more about a link while the pointer is on it.',
      ),
      page(
        'core/icon-button',
        'Icon button',
        'A button with an icon and no words.',
      ),
      page(
        'core/inline-confirm',
        'Inline confirm',
        'Asks if you are sure, in the page and not in a dialog.',
      ),
      page(
        'core/inline-edit',
        'Inline edit',
        'Turns a name into a field, to change it in place.',
      ),
      page('core/kbd', 'Kbd', 'Shows a key on the keyboard.'),
      page('core/layout', 'Layout', 'Puts things in rows, columns and grids.'),
      page(
        'core/list-detail',
        'List and detail',
        'A list beside the thing you picked from it.',
      ),
      page(
        'core/load-more',
        'Load more',
        'Loads the next page of a list as people reach its end.',
      ),
      page(
        'core/menu',
        'Menu',
        'Shows a list of actions from a button or a right-click.',
      ),
      page(
        'core/message',
        'Message',
        'Says that a place is empty or that something failed.',
      ),
      page(
        'core/popover',
        'Popover',
        'Opens a small box at a point on the page.',
      ),
      page(
        'core/progress',
        'Progress',
        'Shows how far along a job is, or that one is running.',
      ),
      page(
        'core/resize-handle',
        'Resize handle',
        'Lets people drag the edge of a column to change its width.',
      ),
      page('core/search', 'Search', 'Finds things as people type.'),
      page(
        'core/segmented-control',
        'Segmented control',
        'Switches between a few views.',
      ),
      page('core/select', 'Select', 'Picks one thing from a list.'),
      page(
        'core/settings',
        'Settings',
        'The rows and groups of a settings page.',
      ),
      page('core/sheet', 'Sheet', 'Slides in from an edge of the screen.'),
      page(
        'core/shortcuts',
        'Shortcuts',
        'Lists the keyboard shortcuts of your app, and lets people change them.',
      ),
      page(
        'core/side-panel',
        'Side panel',
        'Sections of links down the side of a page.',
      ),
      page(
        'core/skeleton',
        'Skeleton',
        'Holds the place of things that are still loading.',
      ),
      page(
        'core/status-tag',
        'Status tag',
        'A word or two about the state of something.',
      ),
      page('core/switch', 'Switch', 'Turns something on or off at once.'),
      page(
        'core/table',
        'Table',
        'Rows and columns, with some columns left out on small screens.',
      ),
      page('core/text', 'Text', 'Sets the size, weight and color of words.'),
      page('core/text-field', 'Text field', 'Takes a line of text.'),
      page(
        'core/toast',
        'Toast',
        'Shows a short message that goes away by itself.',
      ),
      page(
        'core/tooltip',
        'Tooltip',
        'Names a thing while the pointer or the focus is on it.',
      ),
      page('core/tree', 'Tree', 'Rows that open to show the rows inside them.'),
    ],
  },
  {
    title: 'File',
    pages: [
      page(
        'file/csv-table',
        'CSV table',
        'Shows a CSV file as a table, and edits it cell by cell.',
      ),
      page(
        'file/file-dialogs',
        'File dialogs',
        'Asks for the name of a new file, or what to do when a name is taken.',
      ),
      page('file/file-icon', 'File icon', 'An icon for each kind of file.'),
      page(
        'file/file-listing',
        'File listing',
        'A list or a grid of files and folders, with a menu on each and a way to pick many.',
      ),
      page(
        'file/file-match-row',
        'File match row',
        'A search result, with the lines that match.',
      ),
      page(
        'file/file-skeleton',
        'File skeleton',
        'Holds the place of a file while it loads.',
      ),
      page(
        'file/folder-picker',
        'Folder picker',
        'Finds a folder to move things to.',
      ),
      page(
        'file/image-preview',
        'Image, audio and video',
        'Shows a picture, or plays a sound or a video.',
      ),
      page(
        'file/path-bar',
        'Path bar',
        'The top of a page of files: where you are, and what you can do there.',
      ),
      page(
        'file/reader-toolbar',
        'Reader toolbar',
        'Turns the pages of a PDF or a book.',
      ),
      page(
        'file/upload-progress',
        'Upload progress',
        'Shows files as they upload, and what went wrong.',
      ),
    ],
  },
  {
    title: 'Markdown',
    pages: [
      page(
        'markdown/code-editor',
        'Code editor',
        'Edits Markdown and code, as plain text or as a live preview.',
      ),
      page(
        'markdown/editor-menus',
        'Editor menus',
        'The right-click menu of the editor, and the menu on a table.',
      ),
      page(
        'markdown/note-sections',
        'Note sections',
        'What a note says about itself: its headings, its links and its metadata.',
      ),
    ],
  },
]

export const pages = sections.flatMap((section) => section.pages)

export function findPage(path: string) {
  return pages.find((candidate) => candidate.path === path)
}

export function headOf(path: string) {
  const page = findPage(path)
  const name = page?.title ?? 'Page not found'
  const title =
    name === 'Shade' ? 'Shade, a design system for React' : `${name} · Shade`
  return {
    meta: [
      { title },
      { name: 'description', content: page?.description },
      { property: 'og:title', content: title },
    ],
  }
}

const headings = import.meta.glob<Heading[]>('../pages/**/*.mdx', {
  query: '?headings',
  import: 'default',
  eager: true,
})

export const headingsOf = (page: Page) => headings[`../pages/${page.file}.mdx`]!

const loadBody = once(
  import.meta.glob<Body>('../pages/**/*.mdx', { import: 'default' }),
  (file) => `../pages/${file}.mdx`,
)

const loadUses = once(
  import.meta.glob<Uses>('../pages/**/*.mdx', {
    query: '?uses',
    import: 'default',
  }),
  (file) => `../pages/${file}.mdx`,
)

export const pageBody = (path: string) => loadBody(findPage(path)!.file)

export async function loadPage(path: string) {
  const { file } = findPage(path)!
  const [uses] = await Promise.all([loadUses(file), loadBody(file)])
  await Promise.all([
    ...uses.examples.map(loadCode),
    ...(import.meta.env.SSR ? [] : uses.examples.map(loadExample)),
    ...uses.props.map(loadProps),
  ])
}
