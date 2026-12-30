# Shade

React components styled with Tailwind, in light and dark.
[MemoMori](https://memomori.app) and
[Stele](https://github.com/memomori-app/stele) share them.

[![npm](https://img.shields.io/npm/v/@memomori-app/shade)](https://www.npmjs.com/package/@memomori-app/shade)
[![license](https://img.shields.io/npm/l/@memomori-app/shade)](LICENSE)

```sh
npm install @memomori-app/shade tailwindcss
```

On the web, Shade needs React 19, Tailwind 4 and Vite. Add its styles after Tailwind's:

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
- `markdown`: the parts of a Markdown editor and reader, such as `code-editor` and
  `toc-section`. It builds on `core`.
- `file`: the parts of a file browser, such as `file-listing` and
  `upload-progress`. It builds on `core`.
- `native`: the building blocks for React Native. See [React Native](#react-native).

Each sorts its components by size:

- `components/atoms`: one job each, such as `button`, `dialog` and `select`.
- `components/molecules`: a few atoms as one unit, such as `action-menu`.
- `components/organisms`: whole sections, such as `shortcuts-dialog`.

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

`liveView` turns the editor into an editable preview. It hides Markdown marks away
from the caret and draws tables, math, images, callouts and diagrams in place:

```ts
import { renderToHtml } from '@memomori-app/charon/parser'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import { liveView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'

const extensions = createExtensions(preferences, {
  extensions: [
    liveView({
      draw: drawHtml(renderToHtml),
      openLink: (source, event) => openMarkdownLink(source, event),
    }),
  ],
})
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

<CodeEditor viewRef={viewRef} extensions={extensions} doc={doc} fileId={id} />
<EditorToolbar viewRef={viewRef} label="Formatting" groups={groups} />
```

A tool is a `label`, an `Icon` and a `run` that receives the editor. Spread one of
Shade's to change part of it: `{ ...editorTools.embed, run: pickFile }`.
`EditorContextMenu` takes the same `groups`, without menus inside them.
`besideButton` leaves room at the right for a floating button.

The side panel sections, such as `TocSection` and `BacklinksSection`, take their
`title` from you.

The formatting tools have keys of their own, such as Mod-B for bold and Mod-K for a
link, and `createExtensions` turns them on. The toolbar shows them in its tooltips
and menus. `divider`, `image` and `wikilink` start without a key. To set your own
keys, see [Shortcuts](#shortcuts).

`EmojiPickerPanel` is in `core`, and an app that uses it without `markdown` needs
the `emojiAssets` plugin from `core/vite`.

## Files

An app that uses `file` also needs its styles:

```css
@import '@memomori-app/shade/file/styles.css';
```

`FileListing` from `file/components/organisms/file-listing` shows entries as a
list or a grid, with selection, renaming, drag and drop, menus and keys. An entry
is any object that has the fields of `ListEntry`, and one whose `kind` is
`directory` is a directory. Your app fetches the entries and carries out the
actions:

```tsx
const { ready, selection } = useLiveSelection(selected, { pending, listing })

<FileListing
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

`DirectoryTree` and `MoveDialog` pick a directory: pass
`useDirectories`, a hook that fetches the directories in one, and declare it
outside your component. `VideoPreview` and `AudioPreview` play a file, and show the
text you pass in `failures` when they can't. They need `@videojs/react`, which you
install yourself.

The listing listens for the keys in `fileShortcuts` from `file/lib/shortcuts`. To
set your own, see [Shortcuts](#shortcuts).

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

## React Native

`native` holds the same building blocks for iOS and Android, without a browser or
Tailwind. In an Expo app:

```sh
npx expo install @memomori-app/shade lucide-react-native react-native-svg react-native-safe-area-context react-dom
```

Nothing native uses `react-dom`. Installing it with Expo keeps npm from picking a
version that does not match your React.

Put the providers around the app, then import a component by its path:

```tsx
import { SafeAreaProvider } from 'react-native-safe-area-context'
import Plus from 'lucide-react-native/icons/plus'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'
import { ToastProvider } from '@memomori-app/shade/native/state/contexts/toast-context'

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ToastProvider>
          <Button Icon={Plus} onPress={createNote}>
            New note
          </Button>
        </ToastProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  )
}
```

What differs from the web:

- Handlers follow React Native, such as `onPress` and `onChangeText`.
- Icons are passed as components: `Icon={Plus}`, not `icon={<Plus />}`. Import each
  from `lucide-react-native/icons`, since Metro bundles all of the package root.
- `ActionMenu` and `Select` open a sheet. `Dialog` is one too, and sits in the center
  from 1024 points up.
- `notifyToast` and `useToast` come from `core/state/contexts/toast-store`. A toast
  shows below an open sheet or dialog.

`ThemeProvider` follows the system's light or dark mode. Pass `colorScheme` to pick
one, `colors` to replace some, and `fonts` to use your own:

```tsx
const fonts = {
  regular: { fontFamily: 'JetBrainsMono_400Regular' },
  medium: { fontFamily: 'JetBrainsMono_500Medium' },
  semibold: { fontFamily: 'JetBrainsMono_600SemiBold' },
}
```

### Files

`FileListing` is the file browser: a list or a grid that scrolls, loads more and
refreshes. A tap opens an entry, holding one starts a selection, and its menu opens a
sheet. It takes the same entries as the web one, and the hooks for selecting are shared:

```tsx
import { useEntrySelection } from '@memomori-app/shade/file/hooks/use-entry-selection'
import { useLiveSelection } from '@memomori-app/shade/file/hooks/use-live-selection'
import { Message } from '@memomori-app/shade/native/components/atoms/message'
import { SelectionToolbar } from '@memomori-app/shade/native/components/molecules/selection-toolbar'
import { FileListing } from '@memomori-app/shade/native/components/organisms/file-listing'
import {
  deleteAction,
  renameAction,
} from '@memomori-app/shade/native/lib/entry-actions'

const labels = {
  loading: 'Loading folder',
  error: { title: "Couldn't load this folder." },
}

function Folder({ path, entries, isPending, open, rename, remove }) {
  const picked = useEntrySelection({
    entries,
    scopeKey: path,
    isPending,
    isPlaceholder: false,
  })
  const { ready, selection } = useLiveSelection(
    {
      count: picked.count,
      onClear: picked.clear,
      allSelected: picked.allSelected,
      onToggleSelectAll: picked.toggleSelectAll,
      actions: [deleteAction(() => remove(picked.selected))],
    },
    { pending: isPending, listing: path },
  )
  return (
    <>
      {selection.count > 0 && <SelectionToolbar {...selection} />}
      <FileListing
        listing={path}
        labels={labels}
        entries={entries}
        isLoading={isPending}
        ready={ready}
        selected={picked.selected}
        onOpen={open}
        onToggleSelect={picked.toggleEntry}
        getActions={(entry) => [renameAction(() => rename(entry))]}
        emptyState={<Message title="This folder is empty." />}
      />
    </>
  )
}
```

- `FileListing` is the scroll view, so give it the height of the screen and put what
  scrolls along in `header`.
- Keep `renderIcon`, `renderMark` and `renderThumbnail` outside the component. A new
  function redraws every row.
- `RenameDialog`, `FolderPicker` for moving, `FileConflictDialog` and
  `UploadProgress` cover the rest. Each is a sheet that the app opens.

### Editor

`MarkdownEditor` runs Shade's editor with its live preview in a web view. The page
ships inside the package and works offline. It adds about 4 MB to the app's
JavaScript, so only an app that imports it pays for it. It needs one more package:

```sh
npx expo install react-native-webview
```

```tsx
import { useRef, useState } from 'react'
import { KeyboardAvoidingView, Linking } from 'react-native'
import { EditorToolbar } from '@memomori-app/shade/native/components/organisms/editor-toolbar'
import {
  MarkdownEditor,
  type MarkdownEditorHandle,
} from '@memomori-app/shade/native/components/organisms/markdown-editor'
import { editorTools } from '@memomori-app/shade/native/lib/editor-tools'

const groups = [
  [editorTools.undo, editorTools.redo],
  [editorTools.bold, editorTools.taskList],
]

function Note({ id, text, save, signImage }) {
  const editorRef = useRef<MarkdownEditorHandle>(null)
  const [doc, setDoc] = useState(text)
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <MarkdownEditor
        ref={editorRef}
        fileId={id}
        doc={doc}
        label="Note"
        onChange={(next, fileId) => {
          setDoc(next)
          save(fileId, next)
        }}
        onOpenLink={({ href }) => href && Linking.openURL(href)}
        resolveImage={signImage}
      />
      <EditorToolbar editorRef={editorRef} label="Formatting" groups={groups} />
    </KeyboardAvoidingView>
  )
}
```

- `onChange` runs 200 ms after the last key, when the editor loses the focus and
  before another file opens. Use the `fileId` it passes: after a switch it can still
  report the file before.
- A new `doc` for the same file is dropped when the person has typed since.
- `onOpenLink` gets the link as written and its `href`.
- `resolveImage` gets the path of an image in the note and returns a URL to show, or
  `null`. The page loads images from `https:` and `data:` only.
- `onOpenTableMenu` gets `'row'` or `'column'` when the person presses a table's
  handle. Without it, tables show no handles. Keep the value in state and pass it to
  `TableMenu` as `axis`, with the tools you pick from `native/lib/table-tools`.
- `editorRef` can also `insert` text, `focus` and `blur`.

Scripts inside a note never run, and the page never leaves the editor.

## Shortcuts

`createShortcuts` from `core/lib/shortcuts` takes your actions and their keys. It
returns a registry that `ShortcutsDialog` and `ShortcutsPreferencesPanel` read.
`createPageShortcut` from `core/hooks/use-page-shortcut` makes a hook from it.

The editor and the file listing have keys of their own. Hand them your shortcuts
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
  --theme-background: #f6efe0;
  --theme-surface: #f6efe0;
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
pnpm sb     # Storybook on port 6007
pnpm test
pnpm build
pnpm check:package  # build an app from the package
pnpm verify         # all of the above, with types, lint and format
```

The tests run in Chromium: `pnpm exec playwright install chromium`.

Source files import each other as `@memomori-app/shade/…`, the same path an app
uses. `scripts/build.js` turns those into relative paths.

## License

[MIT](LICENSE)
