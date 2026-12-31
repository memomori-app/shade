import {
  BreadcrumbPage,
  Breadcrumbs,
} from '@memomori-app/shade/core/components/molecules/breadcrumbs'

const path = [
  { label: 'Files', href: '#files' },
  { label: 'Garden', href: '#garden' },
]

export default function Path() {
  return (
    <Breadcrumbs path={path}>
      <BreadcrumbPage>Ferns</BreadcrumbPage>
    </Breadcrumbs>
  )
}
