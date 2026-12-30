import type { Meta, StoryObj } from '@storybook/react-vite'
import { ListTree, Quote } from 'lucide-react'
import { fn } from 'storybook/test'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import {
  PositionField,
  PositionInput,
  ReaderToolbar,
} from '@memomori-app/shade/file/components/molecules/reader-toolbar'

const meta = {
  title: 'Molecules/ReaderToolbar',
  component: ReaderToolbar,
  args: {
    label: 'PDF',
    axis: 'vertical',
    previous: { label: 'Previous page', onClick: fn() },
    next: { label: 'Next page', onClick: fn() },
    position: (
      <PositionField
        label="Page"
        value={12}
        min={1}
        max={240}
        suffix="/ 240"
        onCommit={fn()}
      />
    ),
    find: { label: 'Find in the PDF', onClick: fn() },
    leading: (
      <IconButton size="sm" label="Contents" onClick={fn()}>
        <ListTree />
      </IconButton>
    ),
  },
} satisfies Meta<typeof ReaderToolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Pdf: Story = {}

export const PdfOfOnePage: Story = {
  args: {
    previous: { label: 'Previous page', disabled: true, onClick: fn() },
    next: { label: 'Next page', disabled: true, onClick: fn() },
    position: (
      <PositionField
        label="Page"
        value={1}
        min={1}
        max={1}
        suffix="/ 1"
        onCommit={fn()}
      />
    ),
  },
}

export const ThousandsOfPages: Story = {
  args: {
    position: (
      <PositionField
        label="Page"
        value={4999}
        min={1}
        max={12000}
        suffix="/ 12000"
        onCommit={fn()}
      />
    ),
  },
}

export const BookWithSelection: Story = {
  args: {
    label: 'Book',
    axis: 'horizontal',
    position: (
      <PositionField
        label="Location"
        value={1234}
        min={1}
        max={8910}
        prefix="Loc"
        suffix="/ 8910"
        title="Chapter One · 3 min left in chapter · 14%"
        onCommit={fn()}
      />
    ),
    find: { label: 'Find in the book', onClick: fn() },
    children: (
      <Button variant="ghost" size="sm">
        <Quote />
        Quote to note
      </Button>
    ),
  },
}

export const BookWithPrintPages: Story = {
  args: {
    label: 'Book',
    axis: 'horizontal',
    position: (
      <PositionInput
        label="Page"
        value="xii"
        size={4}
        suffix="/ 380"
        onCommit={fn()}
      />
    ),
    find: { label: 'Find in the book', onClick: fn() },
  },
}
