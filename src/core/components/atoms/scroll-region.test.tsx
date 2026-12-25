import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { ScrollRegion } from '@memomori-app/shade/core/components/atoms/scroll-region'
import '../../../../.storybook/styles.css'

test('long content scrolls inside the region and leaves the header in view', () => {
  render(
    <div style={{ display: 'flex', flexDirection: 'column', height: 200 }}>
      <div style={{ height: 40, flexShrink: 0 }}>Header</div>
      <ScrollRegion data-testid="region">
        <div style={{ height: 1000 }} />
      </ScrollRegion>
    </div>,
  )

  const region = screen.getByTestId('region')
  expect(region.clientHeight).toBe(160)
  expect(region.scrollHeight).toBe(1000)
})
