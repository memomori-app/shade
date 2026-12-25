import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { LoadMoreSentinel } from '@memomori-app/shade/core/components/molecules/load-more-sentinel'

const meta = {
  title: 'Molecules/LoadMoreSentinel',
  component: LoadMoreSentinel,
  args: { hasNextPage: true, isFetchingNextPage: false, onLoadMore: fn() },
} satisfies Meta<typeof LoadMoreSentinel>

export default meta
type Story = StoryObj<typeof meta>

const PAGE = 100
const TOTAL = 500

export const EndlessList: Story = {
  argTypes: {
    hasNextPage: { control: false },
    isFetchingNextPage: { control: false },
  },
  render: function Render(args) {
    const [shown, setShown] = useState(PAGE)
    const [fetching, setFetching] = useState(false)
    return (
      <>
        <p className="sticky top-0 bg-background py-2 text-sm font-medium tabular-nums">
          {shown} of {TOTAL} rows
        </p>
        {Array.from({ length: shown }, (_, i) => (
          <p key={i} className="border-t border-line py-2 text-sm">
            Row {i + 1}
          </p>
        ))}
        <LoadMoreSentinel
          hasNextPage={shown < TOTAL}
          isFetchingNextPage={fetching}
          onLoadMore={() => {
            args.onLoadMore()
            setFetching(true)
            setTimeout(() => {
              setShown(shown + PAGE)
              setFetching(false)
            }, 800)
          }}
        />
      </>
    )
  },
}

export const Fetching: Story = { args: { isFetchingNextPage: true } }
