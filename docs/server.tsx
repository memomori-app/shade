import { StrictMode } from 'react'
import { prerender } from 'react-dom/static'
import { App } from './app.tsx'
import { titleOf } from './components/shell.tsx'
import { findPage, loadPage, pages } from './lib/pages.ts'

export const paths = pages.map((page) => page.path)

export async function render(path: string) {
  await loadPage(path)
  const { prelude } = await prerender(
    <StrictMode>
      <App path={path} />
    </StrictMode>,
    { onError: () => {} },
  )
  return {
    title: titleOf(path),
    description: findPage(path)?.description ?? '',
    html: await new Response(prelude).text(),
  }
}
