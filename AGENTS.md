# Shade

- `core/` holds building blocks for any app. It never imports another
  domain, CodeMirror or Charon, and `.oxlintrc.json` enforces that. A component that
  knows nothing about Markdown goes here, even when only Markdown screens use it.
- `markdown/` holds the Markdown editor and reader, and `file/` the file browser and
  the CSV table. Each builds on `core/` alone. Add a folder beside them when another
  kind of app needs parts of its own.
- `file/` does not fetch, route or store. Entries, thumbnails, icons and marks come
  from the app through `FileListProvider` or `FileBrowser`.
- Shade is the design system of MemoMori, and its docs and README say so. Its source,
  stories and tests name none of the apps that use it. App data comes in as
  arguments: `createShortcuts` takes the actions, `createThemes` the themes and
  `createExtensions` the editor extensions.
- Shade draws a component and reports its events. The app picks what appears, its
  order, words, defaults and keys, and passes them in.
- Add a component when two apps use it, or when it is a basic building block.
  A larger feature that one app uses stays in that app.
- Components take no `className`. When a screen needs more, add a prop.
  `code-editor` is the exception, since its caller sizes it.
- Lay out with `flex`, `stack`, `center`, `grid` and `scroll-region`, draw lines
  with `divider` and set type with `text`. A new popup takes its border and
  shadow from `surfaceClass`.
- Import as `@memomori-app/shade/…`, never with `../..`. No barrel files.
- File names are kebab case. Write no code comments; pin surprises with a test.
- Stories and tests sit beside the component, and `stories-smoke.test.tsx`
  renders every story.
- `docs/` is the docs site. When a prop or a behavior changes, change its page.
- Run `pnpm verify` before you commit.
