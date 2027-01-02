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
        'The design system of MemoMori. Try its React components here and copy the code you need.',
      ),
      page('installation', 'Installation', 'Add Shade to a React app.'),
      page(
        'foundations/choosing',
        'Pick a component',
        'Start from what you need, and find the component for it.',
      ),
    ],
  },
  {
    title: 'Foundations',
    pages: [
      page(
        'foundations/principles',
        'Principles',
        'The rules behind how Shade looks and works.',
      ),
      page(
        'foundations/levels',
        'Atoms to organisms',
        'How Shade sorts its components by how much they do.',
      ),
      page(
        'foundations/colors',
        'Colors',
        'Every color has a name that says what it is for, and a value for light and for dark.',
      ),
      page(
        'foundations/typography',
        'Typography',
        'One typeface, a few sizes, and a name for each use.',
      ),
      page(
        'foundations/spacing',
        'Spacing',
        'The gaps between things, and the widths where the layout changes.',
      ),
      page(
        'foundations/shape',
        'Shape and depth',
        'Corners, shadows and what sits on top of what.',
      ),
      page('foundations/icons', 'Icons', 'Shade uses Lucide, in a few sizes.'),
      page('foundations/themes', 'Themes', 'Light, dark, or your own colors.'),
      page(
        'foundations/accessibility',
        'Accessibility',
        'What Shade does for people who use a keyboard, a screen reader or a phone.',
      ),
    ],
  },
  {
    title: 'Patterns',
    pages: [
      page(
        'patterns/forms',
        'Forms',
        'Ask people for something, and help them get it right.',
      ),
      page(
        'patterns/deleting',
        'Deleting',
        'When to ask first, and when to offer an undo.',
      ),
      page(
        'patterns/states',
        'Waiting and failing',
        'What to show while a list loads, when it is empty, and when it fails.',
      ),
      page(
        'patterns/writing',
        'Words',
        'How to write buttons, titles and errors.',
      ),
    ],
  },
  {
    title: 'Atoms',
    pages: [
      page(
        'core/bubble',
        'Bubble',
        'Says something about one thing on the page, and points at it.',
      ),
      page('core/button', 'Button', 'Runs an action, or opens a link.'),
      page(
        'core/checkbox',
        'Checkbox',
        'Picks one thing, or many from a list.',
      ),
      page(
        'core/combobox',
        'Combobox',
        'Picks one thing from a long list, with a search.',
      ),
      page(
        'core/dialog',
        'Dialog',
        'Asks for something over the page. On a phone it rises from the bottom.',
      ),
      page('file/file-icon', 'File icon', 'An icon for each kind of file.'),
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
        'core/info-label',
        'Info label',
        'A small label with a note behind it, on a pointer, a tap or Enter.',
      ),
      page(
        'core/inline-edit',
        'Inline edit',
        'Turns a name into a field, to change it in place.',
      ),
      page('core/kbd', 'Kbd', 'Shows a key on the keyboard.'),
      page('core/layout', 'Layout', 'Puts things in rows, columns and grids.'),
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
      page(
        'core/segmented-control',
        'Segmented control',
        'Switches between a few views.',
      ),
      page('core/select', 'Select', 'Picks one thing from a list.'),
      page('core/sheet', 'Sheet', 'Slides in from an edge of the screen.'),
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
        'core/tooltip',
        'Tooltip',
        'Names a thing while the pointer or the focus is on it.',
      ),
    ],
  },
  {
    title: 'Molecules',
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
      page(
        'core/copy-button',
        'Copy button',
        'Copies a piece of text, then shows a check.',
      ),
      page('core/emoji-picker', 'Emoji picker', 'Finds and picks an emoji.'),
      page(
        'core/error-boundary',
        'Error boundary',
        'Keeps the rest of the page alive when one part breaks.',
      ),
      page(
        'file/file-dialogs',
        'File dialogs',
        'Asks for the name of a new file, or what to do when a name is taken.',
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
        'core/floating-button',
        'Floating button',
        'Stays in the corner of the screen, for the thing people do most.',
      ),
      page(
        'core/inline-confirm',
        'Inline confirm',
        'Asks if you are sure, in the page and not in a dialog.',
      ),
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
        'markdown/note-sections',
        'Note sections',
        'What a note says about itself: its headings, its links and its metadata.',
      ),
      page(
        'file/preview-pane',
        'Preview pane',
        'Shows a file beside the list it came from.',
      ),
      page(
        'core/radio-group',
        'Radio group',
        'Picks one answer from a few, all in sight.',
      ),
      page('core/search', 'Search', 'Finds things as people type.'),
      page(
        'core/settings',
        'Settings',
        'The rows and groups of a settings page.',
      ),
      page(
        'core/status-bar',
        'Status bar',
        'Says one or two small things about the open page, in a line under it.',
      ),
      page(
        'core/toast',
        'Toast',
        'Shows a short message that goes away by itself.',
      ),
      page('core/tree', 'Tree', 'Rows that open to show the rows inside them.'),
    ],
  },
  {
    title: 'Organisms',
    pages: [
      page(
        'code/code-editor',
        'Code editor',
        'Edits code, with colors for each language.',
      ),
      page(
        'file/csv-table',
        'CSV table',
        'Shows a CSV file as a table, and edits it cell by cell.',
      ),
      page(
        'file/calendar-view',
        'Calendar',
        'Lists the events of an ICS file by day, in the time zone of the reader.',
      ),
      page(
        'file/canvas-view',
        'Canvas',
        'Shows a JSON Canvas file as a board of cards to move and zoom.',
      ),
      page(
        'markdown/editor-menus',
        'Editor menus',
        'The right-click menu of the editor, and the menu on a table.',
      ),
      page(
        'file/file-browser',
        'File browser',
        'A list or a grid of files and folders, with a menu on each and a way to pick many.',
      ),
      page(
        'core/find-bar',
        'Find bar',
        'Finds words in a page, a PDF or a note.',
      ),
      page(
        'file/folder-picker',
        'Folder picker',
        'Finds a folder to move things to.',
      ),
      page(
        'file/image-preview',
        'Image, audio, video and 3D',
        'Shows a picture or a 3D model, or plays a sound or a video.',
      ),
      page(
        'markdown/layout-blocks',
        'Layout blocks',
        'Columns, tabs, steps and other blocks in a note, edited in place.',
      ),
      page(
        'markdown/markdown-editor',
        'Markdown editor',
        'Edits a note, as plain text or as a live preview.',
      ),
      page(
        'code/notebook',
        'Notebook',
        'Cells of code and text that people run and edit.',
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
        'core/shortcuts',
        'Shortcuts',
        'Lists the keyboard shortcuts of your app, and lets people change them.',
      ),
      page(
        'core/slideshow',
        'Slideshow',
        'Shows one thing at a time over the whole screen, for a talk.',
      ),
      page(
        'file/upload-progress',
        'Upload progress',
        'Shows files as they upload, and what went wrong.',
      ),
    ],
  },
]

export const pages = sections.flatMap((section) => section.pages)

export function findPage(path: string) {
  return pages.find((candidate) => candidate.path === path)
}

export const markdownPath = ({ path }: Page) =>
  path === '/' ? '/index.md' : `${path}.md`
