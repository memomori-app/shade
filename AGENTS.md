# Shade

- `core/` holds building blocks for any app. It never imports another
  domain, CodeMirror or Charon, and `.oxlintrc.json` enforces that. A component that
  knows nothing about Markdown goes here, even when only Markdown screens use it.
- `code/` holds the code editor, `markdown/` the Markdown editor and reader, and
  `file/` the file browser and the CSV table. `markdown/` builds on `core/` and
  `code/`, the other two on `core/` alone. Add a folder beside them when another
  kind of app needs parts of its own.
- `file/` does not fetch, route or store. Entries, thumbnails, icons and marks come
  from the app through `FileListProvider` or `FileBrowser`.
- Shade is the design system of MemoMori, and its docs and README say so. Its source
  and tests name none of the apps that use it. App data comes in as arguments:
  `createShortcuts` takes the actions, `createThemes` the themes and `CodeEditor` the editor extensions.
- Shade draws a component and reports its events. The app picks what appears, its
  order, words, defaults and keys, and passes them in.
- Add a component when two apps use it, or when it is a basic building block.
  A larger feature that one app uses stays in that app.
- Sort a component into `atoms` when it does one job, `molecules` when it joins a few
  atoms to do one job, and `organisms` when it is a whole part of a screen. It never
  imports from a level above its own. The docs menu names the same level.
- Name a component for what it is, in the plain word other libraries use. Every
  component is a named export, and its file has the same name.
- Components take no `className`. When a screen needs more, add a prop.
  `code-editor` and `markdown-editor` are the exceptions, since their caller sizes them.
- Lay out with `flex`, `stack`, `center`, `grid` and `scroll-region`, draw lines
  with `divider` and set type with `text`. A header over a group is its
  `overline`. A new popup takes its border and shadow from `surfaceClass`.
- Import as `@memomori-app/shade/…`, never with `../..`. No barrel files.
- In `package.json`, `exports` points at the source and `publishConfig.exports` at what npm
  gets. Close a module to npm users with `null` in the second. A `.ts` file in
  `components/`, or a `.tsx` file outside it, needs a line of its own in the first.
- File names are kebab case. Write no code comments; pin surprises with a test.
- Tests sit beside the component.
- `docs/` is the docs site, and the place to try a component. A new public
  component gets a page or a part of one. When a prop or a behavior changes, change its
  page. `docs.test.tsx` renders every example but clicks nothing, so test what a click
  opens beside the component.
- Run `pnpm verify` before you commit.
