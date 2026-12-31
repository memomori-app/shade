import { createFileRoute } from '@tanstack/react-router'
import { NotFound, Page } from '../components/page.tsx'
import { findPage, headOf, loadPage } from '../lib/pages.ts'

export const Route = createFileRoute('/$')({
  loader: async ({ params }) => {
    const path = `/${params._splat}`
    if (findPage(path)) await loadPage(path)
  },
  head: ({ params }) => headOf(`/${params._splat}`),
  component: SplatPage,
})

function SplatPage() {
  const path = `/${Route.useParams()._splat}`
  return findPage(path) ? <Page path={path} /> : <NotFound />
}
