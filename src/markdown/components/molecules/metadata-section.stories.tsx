import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { MetadataSection } from '@memomori-app/shade/markdown/components/molecules/metadata-section'

const meta = {
  title: 'Molecules/MetadataSection',
  component: MetadataSection,
  args: {
    title: 'Metadata',
    metadata: [
      'title: Watering plan for the ferns on the north balcony',
      'date: 2026-03-27',
      'edited: 2026-03-27T07:18:26.922Z',
      'tags: ["garden", "ferns", "balcony", "spring", "north-side"]',
      'source: https://example.com/ferns/watering',
      'aliases: []',
      'status: draft',
    ].join('\n'),
  },
  argTypes: { metadata: { control: 'text' } },
} satisfies Meta<typeof MetadataSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Searchable: Story = {
  args: {
    onOpenTag: fn(),
    search: {
      query: (key, value) =>
        value === undefined ? `[${key}]` : `[${key}:${value}]`,
      open: fn(),
    },
  },
}

export const Nested: Story = {
  args: {
    metadata: [
      'name: fern',
      'care:',
      '  water: every other day',
      '  light:',
      '    from: north',
      '    hours: 4',
      'indoors: true',
      'pots: 12',
    ].join('\n'),
  },
}

export const ListOfLinks: Story = {
  args: {
    metadata: [
      'sources:',
      '  - https://example.com/ferns',
      '  - https://example.com/soil/mixing-soil-for-pots-in-the-shade',
      '  - a conversation, not written down anywhere',
    ].join('\n'),
  },
}

export const LongValues: Story = {
  args: {
    metadata: [
      'summary: >-',
      '  A block scalar that runs well past the width of the rail and has to',
      '  wrap rather than truncate, because the whole of it is the value.',
      'source: https://example.com/a/very/long/path/that/will/not/fit/in/the/rail',
      'tags: [architecture, "a tag phrased as a sentence fragment", go]',
    ].join('\n'),
  },
}

export const TooDeep: Story = {
  args: {
    metadata: ['a:', '  b:', '    c:', '      d:', '        e: 1'].join('\n'),
  },
}

export const Unparseable: Story = {
  args: { metadata: 'title: [unclosed\n  - ???' },
}

export const DuplicateKeys: Story = {
  args: { metadata: 'status: draft\nstatus: refined' },
}
