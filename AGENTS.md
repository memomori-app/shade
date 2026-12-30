# Shade

- `core/` holds building blocks for any app. It never imports another
  domain, CodeMirror or Charon, and `.oxlintrc.json` enforces that. A component that
  knows nothing about Markdown goes here, even when only Markdown screens use it.
- `markdown/` holds the Markdown editor and reader, and `file/` the file browser.
  Each builds on `core/` alone. Add a folder beside them when another kind of app
  needs parts of its own.
- `native/` holds the React Native components. It takes from `core/`, and
  from `file/hooks` and `file/state/domain`, only what runs without a browser, and
  `tsconfig.native.json` and `.oxlintrc.json` enforce that. Its colors copy
  `core/lib/theme/styles.css`, and a test keeps them equal.
- `editor-page/` is the Markdown editor as one page for a web view. `pnpm build` packs
  it into `dist/editor-page/html.js`; in the source `html.ts` is empty. `native/`
  imports only `html` and `protocol` from it.
- `file/` does not fetch, route or store. Entries, thumbnails, icons and marks come
  from the app through `FileListProvider` or `FileListing`.
- Shade names none of the apps that use it, in stories and tests too. App data
  comes in as arguments: `createShortcuts` takes the actions, `createThemes` the
  themes and `createExtensions` the editor extensions.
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
- Run `pnpm verify` before you commit.
