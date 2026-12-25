import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Pencil } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import {
  BreadcrumbPage,
  Breadcrumbs,
  CompactBreadcrumbs,
} from '@memomori-app/shade/core/components/molecules/breadcrumbs'

const pathOf = (...labels: string[]) =>
  labels.map((label, index) => ({
    label,
    href: `#${labels.slice(0, index + 1).join('/')}`,
    onClick: fn(),
  }))

const longName =
  'engineering-notes-and-long-running-migration-plans-for-the-distributed-storage-subsystem'

const meta = {
  title: 'Molecules/Breadcrumbs',
  component: Breadcrumbs,
  args: {
    path: pathOf('Files', 'projects'),
    children: <BreadcrumbPage>garden</BreadcrumbPage>,
  },
} satisfies Meta<typeof Breadcrumbs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Root: Story = {
  args: { path: [], children: <BreadcrumbPage>Files</BreadcrumbPage> },
}

export const WithAction: Story = {
  args: {
    children: (
      <>
        <BreadcrumbPage>garden</BreadcrumbPage>
        <IconButton size="sm" label="Rename">
          <Pencil />
        </IconButton>
      </>
    ),
  },
}

export const DeepPath: Story = {
  args: {
    path: pathOf(
      'Files',
      'projects',
      'engineering',
      'platform',
      'storage',
      'migrations',
      '2026',
      'q3',
      'drafts',
    ),
  },
}

export const LongNames: Story = { args: { path: pathOf('Files', longName) } }

const compact =
  (...labels: string[]) =>
  () => (
    <div style={{ display: 'flex', width: 320 }}>
      <CompactBreadcrumbs path={pathOf(...labels)} />
    </div>
  )

export const Compact: Story = { render: compact('Files', 'Work') }
export const CompactFolded: Story = {
  render: compact('Files', 'Work', 'Clients', 'Acme'),
}
export const CompactLongNames: Story = {
  render: compact(
    'Files',
    'quarterly-planning-and-reviews',
    'client-projects-2026-acme-west',
  ),
}
