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

Some parts need their own styles, a Vite plugin, or a setting for Vite 8.
[Installation](https://shade.zerousers.com/installation) lists them all.

## Learn more

- [Pick a component](https://shade.zerousers.com/foundations/choosing) by what you need it for.
- [Colors](https://shade.zerousers.com/foundations/colors),
  [typography](https://shade.zerousers.com/foundations/typography) and
  [themes](https://shade.zerousers.com/foundations/themes): change them to fit your app.
- [Markdown editor](https://shade.zerousers.com/markdown/markdown-editor): live preview,
  toolbar and links.
- [File browser](https://shade.zerousers.com/file/file-browser) and
  [CSV table](https://shade.zerousers.com/file/csv-table).
- [Shortcuts](https://shade.zerousers.com/core/shortcuts): set the keys, or let people set
  them.
- [Words](https://shade.zerousers.com/patterns/writing): how to write buttons and errors.

Add `.md` to the address of any page to read it as Markdown, for example
[button.md](https://shade.zerousers.com/core/button.md). That suits an AI.

## Develop

```sh
pnpm docs:dev       # the docs site on port 6008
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

## Contributions

This repository does not accept contributions. Please
[open an issue](https://github.com/memomori-app/shade/issues) instead of a pull request.

It is a copy: the source lives in MemoMori's own repository.

## License

[MIT](LICENSE)
