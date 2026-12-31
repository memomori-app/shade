import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/page.tsx'
import { headOf, loadPage } from '../lib/pages.ts'

export const Route = createFileRoute('/')({
  loader: async () => {
    await loadPage('/')
  },
  head: () => headOf('/'),
  component: () => <Page path="/" />,
})
