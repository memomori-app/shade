import {
  BreadcrumbPage,
  Breadcrumbs,
} from '@memomori-app/shade/core/components/molecules/breadcrumbs'

const path = [
  'Files',
  'Garden',
  'North balcony',
  'Pots',
  'Summer',
  'Watering',
].map((label) => ({ label, href: `#${label}` }))

export default function DeepPath() {
  return (
    <div className="w-full max-w-xs">
      <Breadcrumbs path={path}>
        <BreadcrumbPage>Ferns</BreadcrumbPage>
      </Breadcrumbs>
    </div>
  )
}
