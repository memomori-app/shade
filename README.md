# Shade

The design system of [MemoMori](https://memomori.app): React components for notes,
files and editors, styled with Tailwind, in light and dark.
[Stele](https://github.com/memomori-app/stele) uses it too.

Read the docs and try the components at
[shade.zerousers.com](https://shade.zerousers.com).

[![npm](https://img.shields.io/npm/v/@memomori-app/shade)](https://www.npmjs.com/package/@memomori-app/shade)
[![license](https://img.shields.io/npm/l/@memomori-app/shade)](LICENSE)

```sh
npm install @memomori-app/shade tailwindcss
```

Shade needs React 19, Tailwind 4 and Vite. Add its styles after Tailwind's:

```css
@import 'tailwindcss';
@import '@memomori-app/shade/core/styles.css';
```

Then import a component by its path under [`src`](src):

```tsx
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ConfirmDialog } from '@memomori-app/shade/core/components/molecules/confirm-dialog'
```

Shade has one folder per domain:

- `core`: the building blocks any app can use, such as `button`, `dialog` and
  `table`. It never imports another domain.
- `code`: `code-editor`, with its languages, colors, Vim keys and formatting. It
  builds on `core`.
- `markdown`: the parts of a Markdown editor and reader, such as `markdown-editor` and
  `outline-section`. It builds on `core` and `code`.
- `file`: the parts of a file browser, such as `file-browser` and
  `upload-progress`, and `csv-table` for CSV and TSV files. It builds on `core`.

Each sorts its components into
[three levels](https://shade.zerousers.com/foundations/levels):

- `components/atoms`: one job each, such as `button`, `dialog` and `select`.
- `components/molecules`: a few atoms as one unit, such as `action-menu`.
- `components/organisms`: whole parts of a screen, such as `file-browser`.

## Code

An app that uses `code` without `markdown` needs its styles:

```css
@import '@memomori-app/shade/code/styles.css';
```

`CodeEditor` picks the language from the file name. Vim keys and Prettier are
add-ons, so an app that leaves them out doesn't load them:

```tsx
import { CodeEditor } from '@memomori-app/shade/code/components/organisms/code-editor'
import { formatting } from '@memomori-app/shade/code/lib/codemirror/format'
import { vimKeys } from '@memomori-app/shade/code/lib/codemirror/vim-keys'

const extensions = [vimKeys(), formatting()]

<CodeEditor doc={text} fileName="due.ts" lineNumbers="on" extensions={extensions} />
```

An app that makes its own CodeMirror state gets the same setup from
`createEditorSetup` in `code/lib/codemirror/editor-setup`, or `createMarkdownSetup`
in `markdown/lib/codemirror/markdown-setup`.

## Markdown

An app that uses `markdown` also needs its styles:

```css
@import '@memomori-app/shade/markdown/styles.css';
```

And its plugin in `vite.config.ts`:

```ts
import tailwindcss from '@tailwindcss/vite'
import { shade } from '@memomori-app/shade/markdown/vite'

export default defineConfig({ plugins: [tailwindcss(), shade()] })
```

Vite 8 needs one more setting for themes to switch, which
[Installation](https://shade.zerousers.com/installation#set-up-vite) shows.

`liveView` turns the editor into an editable preview. It hides Markdown marks away
from the caret and draws tables, math, images, callouts and diagrams in place:

```tsx
import { renderToHtml } from '@memomori-app/charon/parser'
import { MarkdownEditor } from '@memomori-app/shade/markdown/components/organisms/markdown-editor'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'

const live = liveView({
  draw: drawHtml(renderToHtml),
  openLink: (source, event) => openMarkdownLink(source, event),
})

<MarkdownEditor doc={doc} fileId={id} lineWrapping extensions={live} />
```

`openLink` receives the link as written, such as `[[plants]]` or `#tag`. To draw
blocks with your own components, pass a `draw` that fills the element it gets and
returns a cleanup. Name the fences it can draw in `fences`.

To color links to missing notes, add `wikilinkClass` from
`live-view/wikilink-class`. It receives each target, and returning
`cm-live-broken` or `cm-live-ambiguous` colors the link:

```ts
wikilinkClass.of((target) => (exists(target) ? null : 'cm-live-broken'))
```

`EditorToolbar` from `markdown/components/organisms/editor-toolbar` floats at the
bottom of a scrolling editor. Render it after the editor, inside the element that
scrolls. It takes its own space below the text, and the caret scrolls clear of it.
You pick the tools, their order and their groups. `editorTools` from
`markdown/lib/editor-tools` holds the ones Shade can run:

```tsx
const groups = [
  [editorTools.undo, editorTools.redo],
  [
    editorTools.bold,
    { label: 'List', Icon: List, items: [editorTools.bulletList, editorTools.taskList] },
  ],
  [{ label: 'Save', Icon: Save, run: save }],
]

<MarkdownEditor viewRef={viewRef} doc={doc} fileId={id} />
<EditorToolbar viewRef={viewRef} label="Formatting" groups={groups} />
```

A tool is a `label`, an `Icon` and a `run` that receives the editor. Spread one of
Shade's to change part of it: `{ ...editorTools.embed, run: pickFile }`.
`EditorContextMenu` takes the same `groups`, without menus inside them.
`besideButton` leaves room at the right for a floating button.

The side panel sections, such as `OutlineSection` and `BacklinksSection`, take their
`title` from you.

The formatting tools have keys of their own, such as Mod-B for bold and Mod-K for a
link, and `MarkdownEditor` turns them on. The toolbar shows them in its tooltips
and menus. `divider`, `image` and `wikilink` start without a key. To set your own
keys, see [Shortcuts](#shortcuts).

`EmojiPicker` is in `core`, and an app that uses it without `markdown` needs
the `emojiAssets` plugin from `core/vite`.

## Files

An app that uses `file` also needs its styles:

```css
@import '@memomori-app/shade/file/styles.css';
```

`FileBrowser` from `file/components/organisms/file-browser` shows entries as a
list or a grid, with selection, renaming, drag and drop, menus and keys. An entry
is any object that has the fields of `ListEntry`, and one whose `kind` is
`directory` is a directory. Your app fetches the entries and carries out the
actions:

```tsx
const { ready, selection } = useLiveSelection(selected, { pending, listing })

<FileBrowser
  listing={listing}
  labels={{
    loading: 'Loading plants',
    error: { title: 'Couldn’t load the plants.' },
    count: (count) => `${count} plants`,
  }}
  ready={ready}
  list={{ selected: keys, selecting, onOpen, getActions, renderThumbnail }}
  entries={entries}
  selection={selection}
  columns={[UPDATED_COLUMN, SORTED_SIZE_COLUMN]}
  emptyState={<Message title="This directory is empty." />}
/>
```

`renderThumbnail`, `renderIcon` and `renderMark` draw what only your app knows.
Declare them outside your component, since a new function redraws every row.
Put `RowSheetProvider` around the app: on phones it shows the actions of a row,
and it closes when `scope` changes, so pass the current path.

`FolderTree` lets people pick a directory. Pass it
`useDirectories`, a hook that fetches the directories in one, and declare the hook
outside your component. `VideoPreview` and `AudioPreview` play a file, and show the
text you pass in `failures` when they can't. They need `@videojs/react`, which you
install yourself.

The listing listens for the keys in `fileShortcuts` from `file/lib/shortcuts`. To
set your own, see [Shortcuts](#shortcuts).

### CSV

`CsvTable` draws the text of a CSV or TSV file, and only the rows on screen. It
fills a flex column, and a click on a header sorts the view:

```tsx
<CsvTable content={text} delimiter="," />
```

Pass an `editor` to let people edit it cell by cell. The table turns each edit into
text changes, so the rest of the file stays as it was written. Your app applies the
changes, returns the new text and passes it back as `content`:

```tsx
import { changeText } from '@memomori-app/shade/file/lib/csv/edits'
import type { CsvEditor } from '@memomori-app/shade/file/lib/csv/editor'

const editor: CsvEditor = {
  write: (base, changes) => save(changeText(base, changes)),
  undo,
  redo,
  matchesShortcut,
  menus,
}
```

- `base` is the text the table showed, which can be older than yours when someone
  else edits the file. `changes` are positions in `base`.
- `typing` is true for a keystroke, and `newStep` when undo should stop before it.
- `undo` and `redo` return the new text, or `undefined` when nothing is left.
- `matchesShortcut` comes from `createShortcuts`, with an `undo` and a `redo`.
- `menus` fill the right-click menu. You pick the tools, their order and words, and
  each names a `command`, such as `insertRowAbove`.

## Layout

Lay out with `Flex`, `Stack`, `Center`, `Grid` and `ScrollRegion`, and set type
with `Text`. Components take props, not a `className`:

```tsx
<Stack gap={4}>
  <Flex align="center" justify="between" gap={2}>
    <Text variant="overline">Sessions</Text>
    <Button size="sm">Sign out all</Button>
  </Flex>
  <Text>You are signed in on two devices.</Text>
</Stack>
```

`Grid` takes its `columns` as a number of equal ones, a minimum width to fit as
many as there is room for, or a list. Widths count in quarter rems, as
Tailwind's do. `columns`, `gap` and `rowGap` can change at `sm` and `lg`:

```tsx
<Grid columns={3} gap={4} />
<Grid columns={{ min: 48 }} gap={4} />
<Grid columns={['auto', 'fill']} gap={3} rowGap={1} />
<Grid columns={{ base: 1, lg: [56, 'fill'] }} />
```

`Table` takes its columns as data, so a header and its cells share one width:

```tsx
<Table
  label="Plants"
  rows={plants}
  rowKey={(plant) => plant.id}
  columns={[
    { header: 'Name', cell: (plant) => plant.name },
    { header: 'Pots', width: 20, align: 'end', cell: (plant) => plant.pots },
  ]}
/>
```

Put `ToastProvider` from `core/state/contexts/toast-context` around the app to show
messages with `notifyToast`. Pass `{ message, description }` to put the reason and
next step under the message. A toast without a set duration stays up longer the
longer its text. F6 moves the focus into them.

## Shortcuts

`createShortcuts` from `core/lib/shortcuts` takes your actions and their keys. It
returns a registry that `ShortcutsDialog` and `ShortcutsPreferencesPanel` read.
`createPageShortcut` from `core/hooks/use-page-shortcut` makes a hook from it.

The editor and the file browser have keys of their own. Hand them your shortcuts
before the first render, and they use your keys for every action you define under
the same id, such as `bold` or `format`:

```ts
provideShortcuts(registry.shortcuts)
```

`componentShortcuts` and `fileShortcuts` list those ids with the keys Shade uses
for the ones you leave out.

## Font

Shade ships JetBrains Mono and uses it by default. Set `--font-ui` on the root
element to use another, and import `core/base.css` instead of `core/styles.css` to leave
JetBrains Mono out.

## Theme

Colors are `--theme-*` variables, in
[`src/core/lib/theme/styles.css`](src/core/lib/theme/styles.css). They follow the system's
light or dark mode.

To let people pick, pass themes to `createThemes` from `core/lib/theme`: the
`lightTheme` and `darkTheme` it exports, or your own. Call the `startTheme` it
returns before the first render.

A theme of your own has an `id`. Set its colors under that id; any you leave out
keep the light or dark value of its `colorScheme`:

```css
:root[data-theme='sepia'] {
  --theme-surface: #f6efe0;
  --theme-surface-raised: #fcf8ee;
  --theme-foreground: #3b2f20;
}
```

## Lint

An Oxlint rule reports classes that `Flex`, `Stack`, `Center` or `Text` can
replace. Turn it on in `.oxlintrc.json`:

```json
{
  "jsPlugins": ["@memomori-app/shade/oxlint-plugin"],
  "rules": { "shade/use-shade": "error" }
}
```

## Layers

`z-floating` is for buttons over the page, `z-overlay` for dialogs, menus and
tooltips, and `z-toast` for messages. Overlays share one layer, so the last one
opened is on top.

## Develop

```sh
pnpm docs   # the docs site on port 6008
pnpm sb     # Storybook on port 6007
pnpm test
pnpm build
pnpm check:package  # build an app from the package
pnpm verify         # types, lint, format, tests and the package
```

The tests run in Chromium: `pnpm exec playwright install chromium`.

Source files import each other as `@memomori-app/shade/…`, the same path an app
uses. `scripts/build.js` turns those into relative paths.

### Docs

The docs site is in [`docs/`](docs), a TanStack Start app. To add a page, write
`docs/pages/<path>.mdx` and list it in `docs/lib/site-map.ts`. An example is a file in `docs/examples/` with one
default export, and `<Example name="button/icon" />` shows it with its code. `<Props>`
reads names, types and defaults from the component.

`pnpm docs:build` writes every page as a file to `docs/dist/client`. Vercel runs it with
the settings in `vercel.json`.

## License

[MIT](LICENSE)
